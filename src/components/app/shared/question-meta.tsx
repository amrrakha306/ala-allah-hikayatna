"use client";

// ═══════════════════════════════════════════════════════
// مكونات مشتركة: شارات نوع السؤال وحالة النشر
// ═══════════════════════════════════════════════════════

import { Badge } from "@/components/ui/badge";
import { ListChecks, CheckCheck, PenLine, type LucideIcon } from "lucide-react";
import type { QuestionTypeClient } from "@/lib/types";

export const QUESTION_TYPE_LABELS: Record<QuestionTypeClient, string> = {
  MCQ: "اختيار من متعدد",
  TRUE_FALSE: "صح / خطأ",
  SHORT_ANSWER: "مقالي قصير",
};

export const QUESTION_TYPE_ICONS: Record<QuestionTypeClient, LucideIcon> = {
  MCQ: ListChecks,
  TRUE_FALSE: CheckCheck,
  SHORT_ANSWER: PenLine,
};

export function QuestionTypeBadge({ type }: { type: QuestionTypeClient }) {
  return (
    <Badge variant="secondary" className="gap-1 font-bold">
      {QUESTION_TYPE_LABELS[type] ?? type}
    </Badge>
  );
}

export function PublishedBadge({ published }: { published: boolean }) {
  return published ? (
    <Badge className="gap-1 bg-emerald-600 font-bold text-white hover:bg-emerald-600">منشور</Badge>
  ) : (
    <Badge variant="outline" className="gap-1 font-bold text-muted-foreground">مسودة</Badge>
  );
}
