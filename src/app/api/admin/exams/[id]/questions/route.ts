// ═══════════════════════════════════════════════════════
// POST /api/admin/exams/[id]/questions — إضافة سؤال للامتحان
// ═══════════════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { validateQuestion } from "@/lib/question-validation";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  try {
    const exam = await db.exam.findUnique({ where: { id } });
    if (!exam) return NextResponse.json({ error: "الامتحان غير موجود" }, { status: 404 });

    const body = await req.json().catch(() => null);
    const { data, error: validationError } = validateQuestion(body);
    if (!data) return NextResponse.json({ error: validationError }, { status: 400 });

    // عدد الأسئلة بعد الإضافة
    const count = await db.question.count({ where: { examId: id } });
    if (count >= 100) return NextResponse.json({ error: "الحد الأقصى 100 سؤال في الامتحان" }, { status: 400 });

    const question = await db.question.create({
      data: {
        examId: id,
        order: count + 1,
        type: data.type,
        text: data.text,
        imageUrl: data.imageUrl,
        options: JSON.stringify(data.options),
        correctAnswer: data.correctAnswer,
        explanation: data.explanation,
        points: data.points,
      },
    });
    return NextResponse.json({ question }, { status: 201 });
  } catch (err) {
    console.error("add question error:", err);
    return NextResponse.json({ error: "حصل خطأ — جرّب تاني" }, { status: 500 });
  }
}
