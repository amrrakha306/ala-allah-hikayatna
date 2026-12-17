// ═══════════════════════════════════════════════════════
// POST /api/admin/upload — رفع ملف PDF (أدمن فقط)
// بيحفظ في public/uploads ويرجّع رابط الملف
// ═══════════════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { requireAdmin } from "@/lib/auth";

const MAX_SIZE = 20 * 1024 * 1024; // 20 ميجا

export async function POST(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const form = await req.formData();
    const file = form.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "اختار ملف أولًا" }, { status: 400 });
    }
    if (file.type !== "application/pdf") {
      return NextResponse.json({ error: "الملف لازم يكون PDF" }, { status: 400 });
    }
    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: "الملف كبير جدًا — أقصى حجم 20 ميجا" }, { status: 400 });
    }

    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadsDir, { recursive: true });

    const fileName = `${randomUUID()}.pdf`;
    const buffer = Buffer.from(await file.arrayBuffer());

    // تحقق من البصمة الفعلية للملف — نوع MIME القادم من المتصفح مش كفاية
    if (buffer.subarray(0, 5).toString("latin1") !== "%PDF-") {
      return NextResponse.json({ error: "الملف مش PDF صحيح" }, { status: 400 });
    }

    await writeFile(path.join(uploadsDir, fileName), buffer);

    return NextResponse.json({ url: `/uploads/${fileName}` }, { status: 201 });
  } catch (err) {
    console.error("upload error:", err);
    return NextResponse.json({ error: "حصل خطأ في رفع الملف" }, { status: 500 });
  }
}
