// GET /api/admin/stats — إحصائيات عامة (أدمن فقط)
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const [studentsCount, attemptsCount, exams, publishedExams, lecturesCount, summariesCount] =
    await Promise.all([
      db.user.count({ where: { role: "STUDENT" } }),
      db.attempt.count(),
      db.exam.findMany({
        select: {
          id: true,
          title: true,
          subject: true,
          attempts: { select: { score: true, totalPoints: true, status: true } },
        },
      }),
      db.exam.count({ where: { published: true } }),
      db.lecture.count(),
      db.summary.count(),
    ]);

  const perExam = exams.map((e) => {
    const finished = e.attempts.filter((a) => a.status !== "IN_PROGRESS" && a.score !== null);
    const percentages = finished.map((a) => (a.totalPoints ? (a.score! / a.totalPoints) * 100 : 0));
    return {
      examId: e.id,
      title: e.title,
      subject: e.subject,
      attemptsCount: e.attempts.length,
      avgPercentage: percentages.length
        ? Math.round(percentages.reduce((s, p) => s + p, 0) / percentages.length)
        : null,
      bestPercentage: percentages.length ? Math.round(Math.max(...percentages)) : null,
    };
  });

  return NextResponse.json({
    stats: {
      studentsCount,
      attemptsCount,
      examsCount: exams.length,
      publishedExams,
      lecturesCount,
      summariesCount,
      perExam,
    },
  });
}
