// POST /api/auth/reset-password — تعيين كلمة سر جديدة بالتوكن
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { findUserByResetToken } from "@/lib/password-reset";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const token = String(body?.token ?? "");
    const password = String(body?.password ?? "");

    if (password.length < 6) {
      return NextResponse.json({ error: "كلمة السر لازم 6 حروف على الأقل" }, { status: 400 });
    }

    const record = await findUserByResetToken(token);
    if (!record) {
      return NextResponse.json({ error: "الرابط غير صالح أو انتهت صلاحيته" }, { status: 400 });
    }

    await db.$transaction([
      db.user.update({ where: { id: record.userId }, data: { password: hashPassword(password) } }),
      db.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
    ]);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("reset password error:", err);
    return NextResponse.json({ error: "حصل خطأ — جرّب تاني" }, { status: 500 });
  }
}
