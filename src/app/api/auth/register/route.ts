// POST /api/auth/register — تسجيل طالب جديد (أو أدمن لو الإيميل في ADMIN_EMAILS)
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createSession, hashPassword, isAdminEmail, publicUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const name = String(body?.name ?? "").trim();
    const email = String(body?.email ?? "").trim().toLowerCase();
    const password = String(body?.password ?? "");

    if (name.length < 2) {
      return NextResponse.json({ error: "اكتب اسمك بالكامل (حرفين على الأقل)" }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "الإيميل غير صحيح" }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: "كلمة السر لازم 6 حروف على الأقل" }, { status: 400 });
    }

    // إيميلات الإدارة محجوزة — منع أي حد يسجل بيها ويستولي على الصلاحية
    if (isAdminEmail(email)) {
      return NextResponse.json(
        { error: "الإيميل ده محجوز للإدارة — كلّم الأدمن" },
        { status: 403 }
      );
    }

    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "الإيميل ده مسجل قبل كده — سجّل دخول" }, { status: 409 });
    }

    const user = await db.user.create({
      data: { name, email, password: hashPassword(password), role: "STUDENT" },
    });

    await createSession({ userId: user.id, email: user.email, role: user.role as "STUDENT" | "ADMIN" });
    return NextResponse.json({ user: publicUser(user) }, { status: 201 });
  } catch (err) {
    console.error("register error:", err);
    return NextResponse.json({ error: "حصل خطأ — جرّب تاني" }, { status: 500 });
  }
}
