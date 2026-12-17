// ═══════════════════════════════════════════════════════
// GET    /api/admin/exams/[id] — امتحان بأسئلته (أدمن)
// PATCH  /api/admin/exams/[id] — تعديل بيانات الامتحان
// DELETE /api/admin/exams/[id] — حذف الامتحان وكل ما يتعلق به
// ═══════════════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const exam = await db.exam.findUnique({
    where: { id },
    include: {
      questions: { orderBy: { order: "asc" } },
      _count: { select: { attempts: true } },
    },
  });
  if (!exam) return NextResponse.json({ error: "الامتحان غير موجود" }, { status: 404 });

  return NextResponse.json({ exam });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  try {
    const body = await req.json().catch(() => null);
    const data: Record<string, unknown> = {};

    if (body?.title !== undefined) {
      const title = String(body.title).trim();
      if (title.length < 3) return NextResponse.json({ error: "عنوان الامتحان قصير جدًا" }, { status: 400 });
      data.title = title;
    }
    if (body?.subject !== undefined) {
      const subject = String(body.subject).trim();
      if (subject.length < 2) return NextResponse.json({ error: "اكتب اسم المادة" }, { status: 400 });
      data.subject = subject;
    }
    if (body?.description !== undefined) {
      data.description = String(body.description).trim() || null;
    }
    if (body?.durationMin !== undefined) {
      const durationMin = Number(body.durationMin);
      if (!Number.isInteger(durationMin) || durationMin < 1 || durationMin > 600)
        return NextResponse.json({ error: "المدة لازم تكون من دقيقة لـ 600 دقيقة" }, { status: 400 });
      data.durationMin = durationMin;
    }
    if (body?.maxAttempts !== undefined) {
      const maxAttempts = Number(body.maxAttempts);
      if (!Number.isInteger(maxAttempts) || maxAttempts < 1 || maxAttempts > 20)
        return NextResponse.json({ error: "عدد المحاولات لازم يكون من 1 لـ 20" }, { status: 400 });
      data.maxAttempts = maxAttempts;
    }
    if (body?.published !== undefined) {
      data.published = Boolean(body.published);
    }
    if (body?.scope !== undefined) {
      data.scope = String(body.scope).toUpperCase() === "SECTION" ? "SECTION" : "LECTURE";
    }

    const exam = await db.exam.update({ where: { id }, data });
    return NextResponse.json({ exam: { id: exam.id, published: exam.published } });
  } catch (err) {
    console.error("update exam error:", err);
    return NextResponse.json({ error: "حصل خطأ — جرّب تاني" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  try {
    const exam = await db.exam.findUnique({ where: { id }, include: { _count: { select: { attempts: true } } } });
    if (!exam) return NextResponse.json({ error: "الامتحان غير موجود" }, { status: 404 });
    if (exam._count.attempts > 0) {
      return NextResponse.json(
        { error: `مينفعش تحذف الامتحان ده — فيه ${exam._count.attempts} محاولة مسجلة للطلبة` },
        { status: 409 }
      );
    }
    await db.exam.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("delete exam error:", err);
    return NextResponse.json({ error: "حصل خطأ — جرّب تاني" }, { status: 500 });
  }
}
