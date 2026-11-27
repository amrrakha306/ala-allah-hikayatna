// ═══════════════════════════════════════════════════════
// منطق المحاولات المشترك: التصحيح والتسليم التلقائي
// ═══════════════════════════════════════════════════════

import { db } from "@/lib/db";
import { gradeAnswer } from "@/lib/grading";

/** يصحح كل إجابات المحاولة ويحدّث الدرجة — يستخدم عند التسليم وانتهاء الوقت */
export async function gradeAndFinalizeAttempt(
  attemptId: string,
  status: "SUBMITTED" | "EXPIRED"
): Promise<{ score: number; totalPoints: number }> {
  const attempt = await db.attempt.findUnique({
    where: { id: attemptId },
    include: { answers: true },
  });
  if (!attempt) throw new Error("المحاولة غير موجودة");

  const questions = await db.question.findMany({ where: { examId: attempt.examId } });
  const totalPoints = questions.reduce((s, q) => s + q.points, 0);
  let score = 0;

  for (const q of questions) {
    const existing = attempt.answers.find((a) => a.questionId === q.id);
    const value = existing?.value ?? null;
    const { isCorrect, awarded } = gradeAnswer(
      { type: q.type, options: q.options, correctAnswer: q.correctAnswer, points: q.points },
      value
    );
    score += awarded;

    if (existing && (existing.isCorrect !== isCorrect || existing.points !== awarded)) {
      await db.answer.update({
        where: { id: existing.id },
        data: { isCorrect, points: awarded },
      });
    }
  }

  await db.attempt.update({
    where: { id: attemptId },
    data: { status, score, totalPoints, submittedAt: new Date() },
  });

  return { score, totalPoints };
}

/** لو المحاولة الجارية خلص وقتها — سلمها تلقائيًا (EXPIRED) */
export async function finalizeIfExpired(
  attempt: { id: string; status: string; expiresAt: Date }
): Promise<boolean> {
  if (attempt.status === "IN_PROGRESS" && attempt.expiresAt.getTime() <= Date.now()) {
    await gradeAndFinalizeAttempt(attempt.id, "EXPIRED");
    return true;
  }
  return false;
}
