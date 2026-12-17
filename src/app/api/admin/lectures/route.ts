// ═══════════════════════════════════════════════════════
// POST /api/admin/lectures — إنشاء محاضرة جديدة (أدمن فقط)
// ═══════════════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { isMaterialKind, isMaterialScope } from "@/lib/materials";

/** الروابط المقبولة: ملف مرفوع (/uploads/...) أو رابط http(s) خارجي */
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
    const videoUrl = String(body?.videoUrl ?? "").trim() || null;
    const pdfUrl = String(body?.pdfUrl ?? "").trim() || null;
    const scope = isMaterialScope(body?.scope) ? body.scope : "LECTURE";
    const kind = isMaterialKind(body?.kind) ? body.kind : "FILE";

    if (title.length < 3) return NextResponse.json({ error: "عنوان المحاضرة قصير جدًا" }, { status: 400 });
    if (title.length > 200)
      return NextResponse.json({ error: "عنوان المحاضرة طويل جدًا (أقصى 200 حرف)" }, { status: 400 });
    if (subject.length < 2) return NextResponse.json({ error: "اكتب اسم المادة" }, { status: 400 });
    if (subject.length > 100)
      return NextResponse.json({ error: "اسم المادة طويل جدًا (أقصى 100 حرف)" }, { status: 400 });
    if (!videoUrl && !pdfUrl)
      return NextResponse.json({ error: "ضيف رابط فيديو أو ملف PDF على الأقل" }, { status: 400 });
    if (videoUrl && !isValidContentUrl(videoUrl))
      return NextResponse.json({ error: "الرابط غير صحيح" }, { status: 400 });
    if (pdfUrl && !isValidContentUrl(pdfUrl))
      return NextResponse.json({ error: "الرابط غير صحيح" }, { status: 400 });

    const lecture = await db.lecture.create({
      data: { title, subject, description, scope, kind, videoUrl, pdfUrl },
    });

    return NextResponse.json(
      {
        lecture: {
          id: lecture.id,
          title: lecture.title,
          subject: lecture.subject,
          description: lecture.description,
          scope: lecture.scope,
          kind: lecture.kind,
          videoUrl: lecture.videoUrl,
          pdfUrl: lecture.pdfUrl,
          createdAt: lecture.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("create lecture error:", err);
    return NextResponse.json({ error: "حصل خطأ — جرّب تاني" }, { status: 500 });
  }
}
