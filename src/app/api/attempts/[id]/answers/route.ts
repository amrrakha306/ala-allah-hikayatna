// PUT /api/attempts/[id]/answers — حفظ إجابة سؤال أثناء الامتحان
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { gradeAndFinalizeAttempt } from "@/lib/attempt-service";
import { parseOptions } from "@/lib/grading";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requireUser();
  if (error) return error;

  const { id } = await params;
  try {
    const attempt = await db.attempt.findUnique({ where: { id }, include: { exam: true } });
    if (!attempt || attempt.userId !== user.id) {
      return NextResponse.json({ error: "المحاولة مش موجودة" }, { status: 404 });
    }
    if (attempt.status !== "IN_PROGRESS") {
      return NextResponse.json({ error: "المحاولة دي اتقفلت خلاص", submitted: true }, { status: 409 });
    }
    // الوقت خلص؟ سلم تلقائيًا وارفض الحفظ
    if (attempt.expiresAt.getTime() <= Date.now()) {
      await gradeAndFinalizeAttempt(attempt.id, "EXPIRED");
      return NextResponse.json({ error: "خلص وقت الامتحان — اتسلم تلقائيًا", expired: true }, { status: 409 });
    }

    const body = await req.json().catch(() => null);
    const questionId = String(body?.questionId ?? "");
    const value = body?.value === null ? null : body?.value === undefined ? null : String(body.value);

    const question = await db.question.findUnique({ where: { id: questionId } });
    if (!question || question.examId !== attempt.examId) {
      return NextResponse.json({ error: "السؤال مش من الامتحان ده" }, { status: 400 });
    }

    // التحقق من صحة قيمة الإجابة
    if (value !== null) {
      if (question.type === "MCQ" || question.type === "TRUE_FALSE") {
        const idx = Number(value);
        const options = parseOptions(question.options);
        if (!Number.isInteger(idx) || idx < 0 || idx >= options.length) {
          return NextResponse.json({ error: "إجابة غير صحيحة" }, { status: 400 });
        }
      } else if (value.length > 2000) {
        return NextResponse.json({ error: "الإجابة طويلة جدًا" }, { status: 400 });
      }
    }

    await db.answer.upsert({
      where: { attemptId_questionId: { attemptId: attempt.id, questionId } },
      create: { attemptId: attempt.id, questionId, value },
      update: { value },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("save answer error:", err);
    return NextResponse.json({ error: "حصل خطأ — جرّب تاني" }, { status: 500 });
  }
}
