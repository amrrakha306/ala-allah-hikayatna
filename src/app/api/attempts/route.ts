// POST /api/attempts — بدء محاولة امتحان (أو استكمال الجارية)
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { finalizeIfExpired } from "@/lib/attempt-service";
import { parseOptions } from "@/lib/grading";

export async function POST(req: NextRequest) {
  const { user, error } = await requireUser();
  if (error) return error;

  try {
    const body = await req.json().catch(() => null);
    const examId = String(body?.examId ?? "");
    if (!examId) return NextResponse.json({ error: "حدد الامتحان" }, { status: 400 });

    const exam = await db.exam.findUnique({
      where: { id: examId },
      include: { questions: { orderBy: { order: "asc" } } },
    });
    if (!exam || !exam.published) {
      return NextResponse.json({ error: "الامتحان مش موجود أو مش متاح" }, { status: 404 });
    }
    if (exam.questions.length === 0) {
      return NextResponse.json({ error: "الامتحان لسه من غير أسئلة — بلّغ الأدمن" }, { status: 409 });
    }

    // كل محاولات الطالب في الامتحان ده
    const attempts = await db.attempt.findMany({
      where: { userId: user.id, examId },
      orderBy: { startedAt: "desc" },
    });

    // تسليم تلقائي لأي محاولة جارية خلص وقتها
    for (const att of attempts) {
      if (att.status === "IN_PROGRESS") await finalizeIfExpired(att);
    }
    const fresh = await db.attempt.findMany({ where: { userId: user.id, examId } });

    // في محاولة جارية؟ → استكملها (قبل فحص عدد المحاولات، عشان ميتقفلش عليه)
    const active = fresh.find((a) => a.status === "IN_PROGRESS");
    if (active) {
      const savedAnswers = await db.answer.findMany({
        where: { attemptId: active.id },
        select: { questionId: true, value: true },
      });
      return NextResponse.json({
        attempt: {
          id: active.id,
          expiresAt: active.expiresAt.toISOString(),
          serverTime: new Date().toISOString(),
          remainingSeconds: Math.max(0, Math.floor((active.expiresAt.getTime() - Date.now()) / 1000)),
        },
        questions: exam.questions.map((q) => ({
          id: q.id,
          order: q.order,
          type: q.type,
          text: q.text,
          imageUrl: q.imageUrl,
          options: parseOptions(q.options),
          points: q.points,
        })),
        savedAnswers,
        examTitle: exam.title,
      });
    }

    // منع تجاوز عدد المحاولات المسموحة (بعد التأكد إن مفيش محاولة جارية)
    if (fresh.length >= exam.maxAttempts) {
      return NextResponse.json(
        { error: `خلصت محاولاتك في الامتحان ده (${exam.maxAttempts} من ${exam.maxAttempts})` },
        { status: 409 }
      );
    }

    // محاولة جديدة
    const expiresAt = new Date(Date.now() + exam.durationMin * 60_000);
    const attempt = await db.attempt.create({
      data: { userId: user.id, examId, expiresAt },
    });

    return NextResponse.json({
      attempt: {
        id: attempt.id,
        expiresAt: expiresAt.toISOString(),
        serverTime: new Date().toISOString(),
        remainingSeconds: Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000)),
      },
      questions: exam.questions.map((q) => ({
        id: q.id,
        order: q.order,
        type: q.type,
        text: q.text,
        imageUrl: q.imageUrl,
        options: parseOptions(q.options),
        points: q.points,
      })),
      savedAnswers: [],
      examTitle: exam.title,
    }, { status: 201 });
  } catch (err) {
    console.error("start attempt error:", err);
    return NextResponse.json({ error: "حصل خطأ — جرّب تاني" }, { status: 500 });
  }
}
