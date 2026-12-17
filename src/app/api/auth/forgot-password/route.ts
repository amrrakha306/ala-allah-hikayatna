// POST /api/auth/forgot-password — يبعت رابط إعادة تعيين
// بيرجع نفس الرد دايمًا عشان محدش يعرف الإيميل مسجل ولا لأ
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createResetLink, sendResetEmail } from "@/lib/password-reset";
import { requestOrigin } from "@/lib/google";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const email = String(body?.email ?? "").trim().toLowerCase();
    const ok = { message: "لو الإيميل مسجل عندنا، هيوصلك رابط إعادة التعيين خلال دقيقة" };

    if (!email) return NextResponse.json({ error: "اكتب إيميلك" }, { status: 400 });

    const user = await db.user.findUnique({ where: { email } });
    // حسابات جوجل ملهاش كلمة سر — بنرد بنفس الرسالة بدون إرسال
    if (user && user.password) {
      const link = await createResetLink(user.id, requestOrigin(req));
      await sendResetEmail(user.email, link);
    }

    return NextResponse.json(ok);
  } catch (err) {
    console.error("forgot password error:", err);
    return NextResponse.json({ error: "حصل خطأ — جرّب تاني" }, { status: 500 });
  }
}
