// GET /api/attempts/[id] — نتيجة محاولة (لصاحبها فقط) مع مراجعة الأسئلة
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { finalizeIfExpired } from "@/lib/attempt-service";
import { parseOptions } from "@/lib/grading";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requireUser();
  if (error) return error;

  const { id } = await params;
  const attempt = await db.attempt.findUnique({
    where: { id },
    include: { exam: true, answers: true },
  });

  // الطالب يشوف نتايجه هو فقط
  if (!attempt || attempt.userId !== user.id) {
    return NextResponse.json({ error: "النتيجة دي مش موجودة" }, { status: 404 });
  }

  // جارية ومنتهية الوقت؟ سلمها تلقائيًا
  if (attempt.status === "IN_PROGRESS") {
    const finalized = await finalizeIfExpired(attempt);
    if (!finalized) {
      return NextResponse.json({ error: "لسه بتحل الامتحان — سلّم الأول 🙂" }, { status: 409 });
    }
    // إعادة القراءة بعد التسليم التلقائي
    const fresh = await db.attempt.findUnique({
      where: { id },
      include: { exam: true, answers: true },
    });
    if (fresh) {
      attempt.status = fresh.status;
      attempt.score = fresh.score;
      attempt.totalPoints = fresh.totalPoints;
      attempt.submittedAt = fresh.submittedAt;
    }
  }

  const questions = await db.question.findMany({
    where: { examId: attempt.examId },
    orderBy: { order: "asc" },
  });

  const percentage =
    attempt.score !== null && attempt.totalPoints
      ? Math.round((attempt.score / attempt.totalPoints) * 100)
      : null;

  return NextResponse.json({
    attempt: {
      id: attempt.id,
      examId: attempt.examId,
      status: attempt.status,
      score: attempt.score,
      totalPoints: attempt.totalPoints,
      percentage,
      startedAt: attempt.startedAt.toISOString(),
      submittedAt: attempt.submittedAt?.toISOString() ?? null,
    },
    exam: {
      id: attempt.exam.id,
      title: attempt.exam.title,
      subject: attempt.exam.subject,
      durationMin: attempt.exam.durationMin,
    },
    questions: questions.map((q) => {
      const options = parseOptions(q.options);
      const myAnswer = attempt.answers.find((a) => a.questionId === q.id);
      const isChoice = q.type === "MCQ" || q.type === "TRUE_FALSE";
      return {
        id: q.id,
        order: q.order,
        type: q.type,
        text: q.text,
        imageUrl: q.imageUrl,
        options,
        points: q.points,
        correctAnswer: q.correctAnswer,
        correctLabel: isChoice ? options[Number(q.correctAnswer)] ?? null : q.correctAnswer.split("|")[0],
        explanation: q.explanation,
        myAnswer: myAnswer?.value ?? null,
        myLabel: myAnswer?.value ? (isChoice ? options[Number(myAnswer.value)] ?? null : myAnswer.value) : null,
        isCorrect: myAnswer?.isCorrect ?? false,
        awarded: myAnswer?.points ?? 0,
      };
    }),
  });
}
