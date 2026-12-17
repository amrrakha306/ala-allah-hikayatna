// ═══════════════════════════════════════════════════════
// تسجيل الدخول بجوجل — OAuth 2.0 (Authorization Code)
// بدون مكتبات إضافية: بنكلم endpoints جوجل مباشرة بـ fetch
// الإعداد في .env: GOOGLE_CLIENT_ID + GOOGLE_CLIENT_SECRET
// ═══════════════════════════════════════════════════════

import { randomBytes } from "crypto";
import type { NextRequest } from "next/server";

const AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const USERINFO_URL = "https://openidconnect.googleapis.com/v1/userinfo";

export const OAUTH_STATE_COOKIE = "hikayatna_oauth_state";

/** أصل الطلب الحقيقي (خلف بروكسي أو مباشرة) — مش عنوان ربط السيرفر */
export function requestOrigin(req: NextRequest): string {
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  const proto = (req.headers.get("x-forwarded-proto") ?? "http").split(",")[0].trim();
  return host ? `${proto}://${host}` : req.nextUrl.origin;
}

export function googleCallbackUrl(origin: string): string {
  return process.env.GOOGLE_REDIRECT_URI?.trim() || `${origin}/api/auth/google/callback`;
}

export function createState(): string {
  return randomBytes(24).toString("hex");
}

export function buildAuthUrl(origin: string, state: string): string {
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID ?? "",
    redirect_uri: googleCallbackUrl(origin),
    response_type: "code",
    scope: "openid email profile",
    state,
    access_type: "online",
    prompt: "select_account",
  });
  return `${AUTH_URL}?${params.toString()}`;
}

export interface GoogleProfile {
  sub: string;
  email: string;
  emailVerified: boolean;
  name: string;
  picture: string | null;
}

/** يبادل الكود بتوكن ثم يقرأ بيانات الحساب من جوجل */
export async function exchangeCode(origin: string, code: string): Promise<GoogleProfile> {
  const tokenRes = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID ?? "",
      client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      redirect_uri: googleCallbackUrl(origin),
      grant_type: "authorization_code",
    }),
  });
  const token = (await tokenRes.json().catch(() => null)) as { access_token?: string } | null;
  if (!tokenRes.ok || !token?.access_token) {
    throw new Error("جوجل رفض الكود — جرّب تسجيل الدخول تاني");
  }

  const infoRes = await fetch(USERINFO_URL, {
    headers: { Authorization: `Bearer ${token.access_token}` },
  });
  const info = (await infoRes.json().catch(() => null)) as Record<string, unknown> | null;
  if (!infoRes.ok || !info?.sub || !info?.email) {
    throw new Error("مش قادر أقرأ بيانات حساب جوجل");
  }

  return {
    sub: String(info.sub),
    email: String(info.email).trim().toLowerCase(),
    emailVerified: info.email_verified === true,
    name: String(info.name ?? String(info.email).split("@")[0]).trim(),
    picture: info.picture ? String(info.picture) : null,
  };
}
