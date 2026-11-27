// ═══════════════════════════════════════════════════════
// POST /api/admin/exams/[id]/questions/reorder — ترتيب الأسئلة
// body: { order: string[] } مصفوفة معرفات الأسئلة بالترتيب الجديد
// ═══════════════════════════════════════════════════════

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  try {
    const body = await req.json().catch(() => null);
    const orderIds: string[] = Array.isArray(body?.order) ? body.order.map((x: unknown) => String(x)) : [];
    if (orderIds.length === 0) return NextResponse.json({ error: "لا يوجد ترتيب" }, { status: 400 });

    const questions = await db.question.findMany({ where: { examId: id }, select: { id: true } });
    const validIds = new Set(questions.map((q) => q.id));
    if (orderIds.length !== questions.length || !orderIds.every((qid) => validIds.has(qid))) {
      return NextResponse.json({ error: "الترتيب غير مكتمل" }, { status: 400 });
    }

    await db.$transaction(
      orderIds.map((qid, index) =>
        db.question.update({ where: { id: qid }, data: { order: index + 1 } })
      )
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("reorder questions error:", err);
    return NextResponse.json({ error: "حصل خطأ — جرّب تاني" }, { status: 500 });
  }
}
