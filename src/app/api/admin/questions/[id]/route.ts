// ═══════════════════════════════════════════════════════
// PATCH  /api/admin/questions/[id] — تعديل سؤال
// DELETE /api/admin/questions/[id] — حذف سؤال
// ═══════════════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { validateQuestion } from "@/lib/question-validation";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  try {
    const existing = await db.question.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "السؤال غير موجود" }, { status: 404 });

    const body = await req.json().catch(() => null);
    const { data, error: validationError } = validateQuestion(body);
    if (!data) return NextResponse.json({ error: validationError }, { status: 400 });

    const question = await db.question.update({
      where: { id },
      data: {
        type: data.type,
        text: data.text,
        imageUrl: data.imageUrl,
        options: JSON.stringify(data.options),
        correctAnswer: data.correctAnswer,
        explanation: data.explanation,
        points: data.points,
      },
    });
    return NextResponse.json({ question });
  } catch (err) {
    console.error("update question error:", err);
    return NextResponse.json({ error: "حصل خطأ — جرّب تاني" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  try {
    const existing = await db.question.findUnique({ where: { id }, include: { _count: { select: { answers: true } } } });
    if (!existing) return NextResponse.json({ error: "السؤال غير موجود" }, { status: 404 });

    // لو فيه محاولات محلولة على السؤال ده منعت الحذف (حفاظًا على النتايج)
    if (existing._count.answers > 0) {
      return NextResponse.json(
        { error: "مينفعش تحذف السؤال ده — فيه طلبة أجابوا عليه في محاولات مسجلة" },
        { status: 409 }
      );
    }

    await db.question.delete({ where: { id } });

    // إعادة ترتيب باقي الأسئلة
    const remaining = await db.question.findMany({ where: { examId: existing.examId }, orderBy: { order: "asc" } });
    await db.$transaction(
      remaining.map((q, i) => db.question.update({ where: { id: q.id }, data: { order: i + 1 } }))
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("delete question error:", err);
    return NextResponse.json({ error: "حصل خطأ — جرّب تاني" }, { status: 500 });
  }
}
