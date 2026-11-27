// POST /api/attempts/[id]/submit — التسليم النهائي والتصحيح
// body: { auto?: boolean } — true لو التسليم تلقائي بسبب انتهاء الوقت
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { gradeAndFinalizeAttempt } from "@/lib/attempt-service";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requireUser();
  if (error) return error;

  const { id } = await params;
  try {
    const attempt = await db.attempt.findUnique({ where: { id } });
    if (!attempt || attempt.userId !== user.id) {
      return NextResponse.json({ error: "المحاولة مش موجودة" }, { status: 404 });
    }

    // متسلم قبل كده؟ رجّع النتيجة (idempotent)
    if (attempt.status !== "IN_PROGRESS") {
      return NextResponse.json({
        attemptId: attempt.id,
        score: attempt.score,
        totalPoints: attempt.totalPoints,
        status: attempt.status,
      });
    }

    // التسليم التلقائي (انتهى الوقت) أو الوقت فعليًا خلص → EXPIRED
    const body = await req.json().catch(() => ({}));
    const autoSubmitted = body?.auto === true;
    const status = autoSubmitted || attempt.expiresAt.getTime() <= Date.now() ? "EXPIRED" : "SUBMITTED";
    const { score, totalPoints } = await gradeAndFinalizeAttempt(attempt.id, status);

    return NextResponse.json({ attemptId: attempt.id, score, totalPoints, status });
  } catch (err) {
    console.error("submit attempt error:", err);
    return NextResponse.json({ error: "حصل خطأ — جرّب تاني" }, { status: 500 });
  }
}
