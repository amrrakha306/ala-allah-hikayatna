// ═══════════════════════════════════════════════════════
// GET  /api/admin/exams — كل الامتحانات (أدمن فقط)
// POST /api/admin/exams — إنشاء امتحان جديد
// ═══════════════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const exams = await db.exam.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { questions: true, attempts: true } },
    },
  });

  return NextResponse.json({
    exams: exams.map((e) => ({
      id: e.id,
      title: e.title,
      subject: e.subject,
      description: e.description,
      durationMin: e.durationMin,
      maxAttempts: e.maxAttempts,
      published: e.published,
      scope: e.scope,
      createdAt: e.createdAt.toISOString(),
      questionCount: e._count.questions,
      attemptCount: e._count.attempts,
    })),
  });
}

export async function POST(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json().catch(() => null);
    const title = String(body?.title ?? "").trim();
    const subject = String(body?.subject ?? "").trim();
    const description = String(body?.description ?? "").trim() || null;
    const durationMin = Number(body?.durationMin ?? 30);
    const maxAttempts = Number(body?.maxAttempts ?? 1);
    const published = Boolean(body?.published ?? false);
    const scope = String(body?.scope ?? "LECTURE").toUpperCase() === "SECTION" ? "SECTION" : "LECTURE";

    if (title.length < 3) return NextResponse.json({ error: "عنوان الامتحان قصير جدًا" }, { status: 400 });
    if (subject.length < 2) return NextResponse.json({ error: "اكتب اسم المادة" }, { status: 400 });
    if (!Number.isInteger(durationMin) || durationMin < 1 || durationMin > 600)
      return NextResponse.json({ error: "المدة لازم تكون من دقيقة لـ 600 دقيقة" }, { status: 400 });
    if (!Number.isInteger(maxAttempts) || maxAttempts < 1 || maxAttempts > 20)
      return NextResponse.json({ error: "عدد المحاولات لازم يكون من 1 لـ 20" }, { status: 400 });

    const exam = await db.exam.create({
      data: { title, subject, description, durationMin, maxAttempts, published, scope },
    });
    return NextResponse.json({ exam: { id: exam.id } }, { status: 201 });
  } catch (err) {
    console.error("create exam error:", err);
    return NextResponse.json({ error: "حصل خطأ — جرّب تاني" }, { status: 500 });
  }
}
