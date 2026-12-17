// ═══════════════════════════════════════════════════════
// PATCH  /api/admin/lectures/[id] — تعديل محاضرة
// DELETE /api/admin/lectures/[id] — حذف محاضرة
// ═══════════════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { isMaterialKind, isMaterialScope } from "@/lib/materials";

function isValidContentUrl(url: string): boolean {
  return url.startsWith("/") || /^https?:\/\//i.test(url);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  try {
    const existing = await db.lecture.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "المحاضرة غير موجودة" }, { status: 404 });

    const body = await req.json().catch(() => null);
    const data: Record<string, string | null> = {};

    if (body?.title !== undefined) {
      const title = String(body.title).trim();
      if (title.length < 3 || title.length > 200)
        return NextResponse.json({ error: "عنوان المحاضرة لازم من 3 لـ 200 حرف" }, { status: 400 });
      data.title = title;
    }
    if (body?.subject !== undefined) {
      const subject = String(body.subject).trim();
      if (subject.length < 2 || subject.length > 100)
        return NextResponse.json({ error: "اسم المادة لازم من 2 لـ 100 حرف" }, { status: 400 });
      data.subject = subject;
    }
    if (body?.description !== undefined) data.description = String(body.description).trim() || null;
    if (body?.videoUrl !== undefined) data.videoUrl = String(body.videoUrl).trim() || null;
    if (body?.pdfUrl !== undefined) data.pdfUrl = String(body.pdfUrl).trim() || null;
    if (body?.scope !== undefined) {
      if (!isMaterialScope(body.scope))
        return NextResponse.json({ error: "نوع المحتوى غير معروف" }, { status: 400 });
      data.scope = body.scope;
    }
    if (body?.kind !== undefined) {
      if (!isMaterialKind(body.kind))
        return NextResponse.json({ error: "شكل الملف غير معروف" }, { status: 400 });
      data.kind = body.kind;
    }

    const finalVideo = (data.videoUrl !== undefined ? data.videoUrl : existing.videoUrl) ?? null;
    const finalPdf = (data.pdfUrl !== undefined ? data.pdfUrl : existing.pdfUrl) ?? null;
    if (!finalVideo && !finalPdf)
      return NextResponse.json({ error: "ضيف رابط فيديو أو ملف PDF على الأقل" }, { status: 400 });
    if (finalVideo && !isValidContentUrl(finalVideo))
      return NextResponse.json({ error: "رابط الفيديو غير صحيح" }, { status: 400 });
    if (finalPdf && !isValidContentUrl(finalPdf))
      return NextResponse.json({ error: "رابط الملف غير صحيح" }, { status: 400 });

    await db.lecture.update({ where: { id }, data });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("update lecture error:", err);
    return NextResponse.json({ error: "حصل خطأ — جرّب تاني" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  try {
    const existing = await db.lecture.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "المحاضرة غير موجودة" }, { status: 404 });

    await db.lecture.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("delete lecture error:", err);
    return NextResponse.json({ error: "حصل خطأ — جرّب تاني" }, { status: 500 });
  }
}
