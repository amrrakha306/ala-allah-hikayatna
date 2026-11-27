// ═══════════════════════════════════════════════════════
// POST /api/admin/summaries — إنشاء ملخص جديد (أدمن فقط)
// ═══════════════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

function isValidContentUrl(url: string): boolean {
  return url.startsWith("/") || /^https?:\/\//i.test(url);
}

export async function POST(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json().catch(() => null);
    const title = String(body?.title ?? "").trim();
    const subject = String(body?.subject ?? "").trim();
    const description = String(body?.description ?? "").trim() || null;
    const pdfUrl = String(body?.pdfUrl ?? "").trim() || null;

    if (title.length < 3 || title.length > 200)
      return NextResponse.json({ error: "عنوان الملخص لازم من 3 لـ 200 حرف" }, { status: 400 });
    if (subject.length < 2 || subject.length > 100)
      return NextResponse.json({ error: "اسم المادة لازم من 2 لـ 100 حرف" }, { status: 400 });
    if (!pdfUrl) return NextResponse.json({ error: "لازم ملف PDF أو رابط له" }, { status: 400 });
    if (!isValidContentUrl(pdfUrl))
      return NextResponse.json({ error: "الرابط غير صحيح" }, { status: 400 });

    const summary = await db.summary.create({ data: { title, subject, description, pdfUrl } });
    return NextResponse.json({ summary: { id: summary.id } }, { status: 201 });
  } catch (err) {
    console.error("create summary error:", err);
    return NextResponse.json({ error: "حصل خطأ — جرّب تاني" }, { status: 500 });
  }
}
