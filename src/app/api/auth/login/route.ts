// POST /api/auth/login — تسجيل الدخول
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createSession, publicUser, verifyPassword } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const email = String(body?.email ?? "").trim().toLowerCase();
    const password = String(body?.password ?? "");

    if (!email || !password) {
      return NextResponse.json({ error: "اكتب الإيميل وكلمة السر" }, { status: 400 });
    }

    const user = await db.user.findUnique({ where: { email } });
    // حسابات جوجل ملهاش كلمة سر — لازم يدخل بجوجل
    if (!user || !user.password || !verifyPassword(password, user.password)) {
      return NextResponse.json(
        { error: user && !user.password ? "الحساب ده بيدخل بجوجل" : "الإيميل أو كلمة السر غلط" },
        { status: 401 }
      );
    }

    await createSession({ userId: user.id, email: user.email, role: user.role as "STUDENT" | "ADMIN" });
    return NextResponse.json({ user: publicUser(user) });
  } catch (err) {
    console.error("login error:", err);
    return NextResponse.json({ error: "حصل خطأ — جرّب تاني" }, { status: 500 });
  }
}
