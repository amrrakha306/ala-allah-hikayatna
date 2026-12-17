// GET /api/public/preview — معاينة عامة (بدون تسجيل): أحدث الامتحانات والمحاضرات
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const [exams, lectures] = await Promise.all([
      db.exam.findMany({
        where: { published: true },
        orderBy: { createdAt: "desc" },
        take: 3,
        select: {
          id: true,
          title: true,
          subject: true,
          description: true,
          durationMin: true,
          _count: { select: { questions: true } },
        },
      }),
      db.lecture.findMany({
        orderBy: { createdAt: "desc" },
        take: 3,
        select: { id: true, title: true, subject: true, description: true },
      }),
    ]);

    return NextResponse.json({
      exams: exams.map((e) => ({
        id: e.id,
        title: e.title,
        subject: e.subject,
        description: e.description,
        durationMin: e.durationMin,
        questionCount: e._count.questions,
      })),
      lectures: lectures.map((l) => ({
        id: l.id,
        title: l.title,
        subject: l.subject,
        description: l.description,
      })),
    });
  } catch (err) {
    console.error("public preview error:", err);
    return NextResponse.json({ exams: [], lectures: [] });
  }
}
