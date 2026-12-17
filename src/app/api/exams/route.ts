// GET /api/exams — الامتحانات المنشورة للطالب + حالته في كل واحد
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { finalizeIfExpired } from "@/lib/attempt-service";
import type { ExamListItem } from "@/lib/types";

export async function GET() {
  const { user, error } = await requireUser();
  if (error) return error;

  const exams = await db.exam.findMany({
    where: { published: true },
    include: {
      questions: { select: { points: true } },
      attempts: { where: { userId: user.id }, orderBy: { startedAt: "desc" } },
    },
    orderBy: { createdAt: "desc" },
  });

  const items: ExamListItem[] = [];
  for (const exam of exams) {
    // تسليم تلقائي لأي محاولة جارية خلص وقتها
    for (const att of exam.attempts) {
      if (att.status === "IN_PROGRESS") await finalizeIfExpired(att);
    }
    // إعادة القراءة بعد احتمال التسليم التلقائي
    const attempts = await db.attempt.findMany({
      where: { userId: user.id, examId: exam.id },
      select: { status: true, score: true, totalPoints: true },
    });

    const finished = attempts.filter((a) => a.status !== "IN_PROGRESS");
    const bestScore = finished.length
      ? Math.max(...finished.map((a) => (a.totalPoints ? Math.round((a.score! / a.totalPoints) * 100) : 0)))
      : null;

    items.push({
      id: exam.id,
      title: exam.title,
      subject: exam.subject,
      description: exam.description,
      durationMin: exam.durationMin,
      maxAttempts: exam.maxAttempts,
      published: exam.published,
      scope: exam.scope === "SECTION" ? "SECTION" : "LECTURE",
      questionCount: exam.questions.length,
      totalPoints: exam.questions.reduce((s, q) => s + q.points, 0),
      myAttemptsUsed: attempts.length,
      hasActiveAttempt: attempts.some((a) => a.status === "IN_PROGRESS"),
      bestScore,
    });
  }

  return NextResponse.json({ exams: items });
}
