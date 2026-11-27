// GET /api/my/attempts — تاريخ كل محاولاتي
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { finalizeIfExpired } from "@/lib/attempt-service";
import type { AttemptSummary } from "@/lib/types";

export async function GET() {
  const { user, error } = await requireUser();
  if (error) return error;

  const attempts = await db.attempt.findMany({
    where: { userId: user.id },
    include: { exam: { select: { title: true, subject: true, durationMin: true } } },
    orderBy: { startedAt: "desc" },
  });

  const items: AttemptSummary[] = [];
  for (const a of attempts) {
    let { status, score, totalPoints } = a;
    if (status === "IN_PROGRESS") {
      const finalized = await finalizeIfExpired(a);
      if (finalized) {
        const fresh = await db.attempt.findUnique({ where: { id: a.id } });
        if (fresh) {
          status = fresh.status;
          score = fresh.score;
          totalPoints = fresh.totalPoints;
        }
      }
    }
    items.push({
      id: a.id,
      examId: a.examId,
      examTitle: a.exam.title,
      examSubject: a.exam.subject,
      status: status as AttemptSummary["status"],
      score,
      totalPoints,
      percentage: score !== null && totalPoints ? Math.round((score / totalPoints) * 100) : null,
      startedAt: a.startedAt.toISOString(),
      submittedAt: a.submittedAt?.toISOString() ?? null,
      durationMin: a.exam.durationMin,
    });
  }

  return NextResponse.json({ attempts: items });
}
