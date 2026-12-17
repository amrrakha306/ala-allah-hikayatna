// ═══════════════════════════════════════════════════════
// GET /api/lectures — كل المحاضرات (للمسجلين فقط)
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
    const scope = (req.nextUrl.searchParams.get("scope") ?? "").trim().toUpperCase();
    const kind = (req.nextUrl.searchParams.get("kind") ?? "").trim().toUpperCase();

    const all = await db.lecture.findMany({ orderBy: { createdAt: "desc" } });

    // فلترة في الذاكرة لضمان بحث غير حساس لحالة الأحرف (SQLite contains حساسة للحروف اللاتينية)
    const lectures = all.filter((l) => {
      if (subject && l.subject !== subject) return false;
      if (scope && l.scope !== scope) return false;
      if (kind && l.kind !== kind) return false;
      if (!q) return true;
      return (
        l.title.toLowerCase().includes(q) || (l.description ?? "").toLowerCase().includes(q)
      );
    });

    return NextResponse.json({
      lectures: lectures.map((l) => ({
        id: l.id,
        title: l.title,
        subject: l.subject,
        description: l.description,
        scope: l.scope,
        kind: l.kind,
        videoUrl: l.videoUrl,
        pdfUrl: l.pdfUrl,
        createdAt: l.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    console.error("list lectures error:", err);
    return NextResponse.json({ error: "حصل خطأ — جرّب تاني" }, { status: 500 });
  }
}
