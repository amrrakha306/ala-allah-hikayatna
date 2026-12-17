// ═══════════════════════════════════════════════════════
// المصادقة والصلاحيات (تُفحص من السيرفر فقط)
// Auth: scrypt password hashing + JWT session cookie (jose)
// ═══════════════════════════════════════════════════════

import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import { SignJWT, jwtVerify } from "jose";
import { db } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";

export const SESSION_COOKIE = "hikayatna_session";
const SESSION_DAYS = 30;

export { hashPassword, verifyPassword };

// ─── إيميلات الأدمنز من إعدادات البيئة ───────────────────

export function getAdminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email: string): boolean {
  return getAdminEmails().includes(email.trim().toLowerCase());
}

/** هل إعدادات جوجل موجودة؟ (لو مش موجودة البوتون مش هيظهر) */
export function isGoogleConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

// ─── الجلسة (JWT في كوكي httpOnly) ───────────────────────

export interface SessionPayload {
  userId: string;
  email: string;
  role: "STUDENT" | "ADMIN";
}

function getSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("JWT_SECRET غير مضبوط في ملف .env");
  }
  return new TextEncoder().encode(secret);
}

export async function createSession(payload: SessionPayload): Promise<void> {
  const token = await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(getSecret());

  // كوكي secure تلقائيًا مع https فقط — عشان تشتغل في التطوير المحلي كمان
  const hdrs = await headers();
  const isHttps = (hdrs.get("x-forwarded-proto") ?? "http").split(",")[0].trim() === "https";

  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    maxAge: SESSION_DAYS * 24 * 60 * 60,
    path: "/",
  });
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

/** يقرأ الجلسة من الكوكي ويتحقق منها — يرجع null لو غير صالحة */
export async function getSession(): Promise<SessionPayload | null> {
  try {
    const store = await cookies();
    const token = store.get(SESSION_COOKIE)?.value;
    if (!token) return null;
    const { payload } = await jwtVerify(token, getSecret());
    if (!payload.userId || !payload.email) return null;
    return {
      userId: payload.userId as string,
      email: payload.email as string,
      role: payload.role as "STUDENT" | "ADMIN",
    };
  } catch {
    return null;
  }
}

/** المستخدم الحالي من قاعدة البيانات (مع مزامنة دور الأدمن من ADMIN_EMAILS) */
export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;
  const user = await db.user.findUnique({ where: { id: session.userId } });
  if (!user) return null;

  // ترقية الدور تلقائيًا لو الإيميل أُضيف لقائمة الأدمنز
  if (user.role !== "ADMIN" && isAdminEmail(user.email)) {
    await db.user.update({ where: { id: user.id }, data: { role: "ADMIN" } });
    return { ...user, role: "ADMIN" };
  }
  return user;
}

// ─── حماية مسارات الـ API ─────────────────────────────────

/** يرجع المستخدم أو رد 401 — استخدمها كأول سطر في أي API محمي */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    return {
      user: null,
      error: NextResponse.json({ error: "يجب تسجيل الدخول أولًا" }, { status: 401 }),
    };
  }
  return { user, error: null as null };
}

/** يرجع المستخدم الأدمن أو رد 401/403 */
export async function requireAdmin() {
  const { user, error } = await requireUser();
  if (error) return { user: null, error };
  if (user!.role !== "ADMIN") {
    return {
      user: null,
      error: NextResponse.json({ error: "هذه الصفحة للأدمن فقط" }, { status: 403 }),
    };
  }
  return { user: user!, error: null as null };
}

/** معلومات المستخدم الآمنة للإرسال للعميل */
export function publicUser(user: { id: string; email: string; name: string; role: string }) {
  return { id: user.id, email: user.email, name: user.name, role: user.role as "STUDENT" | "ADMIN" };
}
