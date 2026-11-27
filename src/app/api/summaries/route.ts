// ═══════════════════════════════════════════════════════
// GET /api/summaries — كل الملخصات (للمسجلين فقط)
// يدعم ?q= للبحث في العنوان والوصف و ?subject= للفلترة بالمادة
// ═══════════════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const { error } = await requireUser();
  if (error) return error;

  try {
    const q = (req.nextUrl.searchParams.get("q") ?? "").trim().toLowerCase();
    const subject = (req.nextUrl.searchParams.get("subject") ?? "").trim();

    const all = await db.summary.findMany({ orderBy: { createdAt: "desc" } });

    // فلترة في الذاكرة لضمان بحث غير حساس لحالة الأحرف (SQLite contains حساسة للحروف اللاتينية)
    const summaries = all.filter((s) => {
      if (subject && s.subject !== subject) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) || (s.description ?? "").toLowerCase().includes(q)
      );
    });

    return NextResponse.json({
      summaries: summaries.map((s) => ({
        id: s.id,
        title: s.title,
        subject: s.subject,
        description: s.description,
        pdfUrl: s.pdfUrl,
        createdAt: s.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    console.error("list summaries error:", err);
    return NextResponse.json({ error: "حصل خطأ — جرّب تاني" }, { status: 500 });
  }
}
