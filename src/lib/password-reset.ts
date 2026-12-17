// ═══════════════════════════════════════════════════════
// إعادة تعيين كلمة السر: توكن مؤقت + إرسال رابط بالإيميل
// الإرسال عبر Resend (HTTP فقط، بدون مكتبات).
// لو RESEND_API_KEY مش موجود، الرابط بيتكتب في لوج السيرفر.
// ═══════════════════════════════════════════════════════

import { createHash, randomBytes } from "crypto";
import { db } from "@/lib/db";

const TOKEN_MINUTES = 60;

export function hashToken(raw: string): string {
  return createHash("sha256").update(raw).digest("hex");
}

/** ينشئ توكن جديد ويرجّع الرابط الجاهز */
export async function createResetLink(userId: string, origin: string): Promise<string> {
  const raw = randomBytes(32).toString("hex");

  // نلغي أي توكن قديم غير مستخدم
  await db.passwordResetToken.deleteMany({ where: { userId, usedAt: null } });
  await db.passwordResetToken.create({
    data: {
      userId,
      tokenHash: hashToken(raw),
      expiresAt: new Date(Date.now() + TOKEN_MINUTES * 60_000),
    },
  });

  return `${origin}/#/reset?token=${raw}`;
}

export async function sendResetEmail(email: string, link: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (!key || !from) {
    console.warn(`[password-reset] إيميل الإعداد مش موجود — الرابط لـ ${email}: ${link}`);
    return false;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [email],
        subject: "إعادة تعيين كلمة السر — على الله حكايتنا 😴📚",
        html: `
          <div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;line-height:1.9;color:#2A211B">
            <h2 style="color:#1A1310">إعادة تعيين كلمة السر</h2>
            <p>وصلنا طلب لإعادة تعيين كلمة السر لحسابك.</p>
            <p><a href="${link}" style="display:inline-block;background:#2A211B;color:#fff;padding:12px 22px;border-radius:10px;text-decoration:none">اختار كلمة سر جديدة</a></p>
            <p style="font-size:13px;color:#6b5d50">الرابط صالح لمدة ساعة. لو مش انت اللي طلبت، تجاهل الرسالة.</p>
          </div>`,
      }),
    });
    if (!res.ok) console.error("[password-reset] resend error:", res.status, await res.text());
    return res.ok;
  } catch (err) {
    console.error("[password-reset] send failed:", err);
    return false;
  }
}

/** يتحقق من التوكن ويرجّع المستخدم لو صالح */
export async function findUserByResetToken(raw: string) {
  if (!raw) return null;
  const record = await db.passwordResetToken.findUnique({
    where: { tokenHash: hashToken(raw) },
    include: { user: true },
  });
  if (!record || record.usedAt || record.expiresAt.getTime() <= Date.now()) return null;
  return record;
}
