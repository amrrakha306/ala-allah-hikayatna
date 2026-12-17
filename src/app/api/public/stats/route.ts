// GET /api/public/stats — أرقام عامة للصفحة التعريفية (بدون بيانات شخصية)
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const [exams, lectures, students] = await Promise.all([
      db.exam.count({ where: { published: true } }),
      db.lecture.count(),
      db.user.count({ where: { role: "STUDENT" } }),
    ]);
    return NextResponse.json({ exams, lectures, students });
  } catch (err) {
    console.error("public stats error:", err);
    return NextResponse.json({ exams: 0, lectures: 0, students: 0 });
  }
}
