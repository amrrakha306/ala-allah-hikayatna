// GET /api/admin/results — كل محاولات الطلبة في كل الامتحانات (أدمن فقط)
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { finalizeIfExpired } from "@/lib/attempt-service";
import type { AdminResultRow } from "@/lib/types";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const attempts = await db.attempt.findMany({
      include: {
        user: { select: { name: true, email: true } },
        exam: { select: { title: true, subject: true } },
      },
      orderBy: { startedAt: "desc" },
    });

    const results: AdminResultRow[] = [];
    for (const a of attempts) {
      let { status, score, totalPoints, submittedAt } = a;
      // محاولة جارية خلص وقتها؟ تصحح وتسجل تلقائيًا قبل عرض النتايج
      if (status === "IN_PROGRESS") {
        const finalized = await finalizeIfExpired(a);
        if (finalized) {
          const fresh = await db.attempt.findUnique({ where: { id: a.id } });
          if (fresh) {
            status = fresh.status;
            score = fresh.score;
            totalPoints = fresh.totalPoints;
            submittedAt = fresh.submittedAt;
          }
        }
      }
      results.push({
        attemptId: a.id,
        studentName: a.user.name,
        studentEmail: a.user.email,
        examTitle: a.exam.title,
        examSubject: a.exam.subject,
        score,
        totalPoints,
        percentage:
          score !== null && totalPoints ? Math.round((score / totalPoints) * 100) : null,
        status: status as AdminResultRow["status"],
        startedAt: a.startedAt.toISOString(),
        submittedAt: submittedAt?.toISOString() ?? null,
      });
    }

    return NextResponse.json({ results });
  } catch (err) {
    console.error("admin results error:", err);
    return NextResponse.json({ error: "حصل خطأ — جرّب تاني" }, { status: 500 });
  }
}
