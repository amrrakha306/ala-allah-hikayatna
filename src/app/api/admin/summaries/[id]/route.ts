// ═══════════════════════════════════════════════════════
// PATCH  /api/admin/summaries/[id] — تعديل ملخص
// DELETE /api/admin/summaries/[id] — حذف ملخص
// ═══════════════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

function isValidContentUrl(url: string): boolean {
  return url.startsWith("/") || /^https?:\/\//i.test(url);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  try {
    const existing = await db.summary.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "الملخص غير موجود" }, { status: 404 });

    const body = await req.json().catch(() => null);
    const data: Record<string, string | null> = {};

    if (body?.title !== undefined) {
      const title = String(body.title).trim();
      if (title.length < 3 || title.length > 200)
        return NextResponse.json({ error: "عنوان الملخص لازم من 3 لـ 200 حرف" }, { status: 400 });
      data.title = title;
    }
    if (body?.subject !== undefined) {
      const subject = String(body.subject).trim();
      if (subject.length < 2 || subject.length > 100)
        return NextResponse.json({ error: "اسم المادة لازم من 2 لـ 100 حرف" }, { status: 400 });
      data.subject = subject;
    }
    if (body?.description !== undefined) data.description = String(body.description).trim() || null;
    if (body?.pdfUrl !== undefined) data.pdfUrl = String(body.pdfUrl).trim() || null;

    const finalPdf = (data.pdfUrl !== undefined ? data.pdfUrl : existing.pdfUrl) ?? null;
    if (!finalPdf) return NextResponse.json({ error: "لازم ملف PDF أو رابط له" }, { status: 400 });
    if (!isValidContentUrl(finalPdf))
      return NextResponse.json({ error: "رابط الملف غير صحيح" }, { status: 400 });

    await db.summary.update({ where: { id }, data });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("update summary error:", err);
    return NextResponse.json({ error: "حصل خطأ — جرّب تاني" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  try {
    const existing = await db.summary.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "الملخص غير موجود" }, { status: 404 });

    await db.summary.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("delete summary error:", err);
    return NextResponse.json({ error: "حصل خطأ — جرّب تاني" }, { status: 500 });
  }
}
