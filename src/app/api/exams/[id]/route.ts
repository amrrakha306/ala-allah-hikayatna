// GET /api/exams/[id] — تفاصيل امتحان منشور للطالب + محاولاته فيه
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { finalizeIfExpired } from "@/lib/attempt-service";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();

  const { id } = await params;
  const exam = await db.exam.findUnique({
    where: { id },
    include: { questions: { select: { points: true } } },
  });
  if (!exam || !exam.published) {
    return NextResponse.json({ error: "الامتحان مش موجود أو مش منشور" }, { status: 404 });
  }

  // الزائر يشوف تفاصيل الامتحان بدون محاولات
  const attempts = user
    ? await db.attempt.findMany({
        where: { userId: user.id, examId: id },
        orderBy: { startedAt: "desc" },
      })
    : [];

  for (const att of attempts) {
    if (att.status === "IN_PROGRESS") await finalizeIfExpired(att);
  }
  const freshAttempts = user
    ? await db.attempt.findMany({
        where: { userId: user.id, examId: id },
        orderBy: { startedAt: "desc" },
      })
    : [];

  return NextResponse.json({
    exam: {
      id: exam.id,
      title: exam.title,
      subject: exam.subject,
      description: exam.description,
      durationMin: exam.durationMin,
      maxAttempts: exam.maxAttempts,
      questionCount: exam.questions.length,
      totalPoints: exam.questions.reduce((s, q) => s + q.points, 0),
    },
    attempts: freshAttempts.map((a) => ({
      id: a.id,
      status: a.status,
      score: a.score,
      totalPoints: a.totalPoints,
      percentage: a.score !== null && a.totalPoints ? Math.round((a.score / a.totalPoints) * 100) : null,
      startedAt: a.startedAt.toISOString(),
      submittedAt: a.submittedAt?.toISOString() ?? null,
    })),
  });
}
