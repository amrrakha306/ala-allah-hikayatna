"use client";

// ═══════════════════════════════════════════════════════
// تنسيقات ومكونات مشتركة لعرض الحالات والتواريخ
// ═══════════════════════════════════════════════════════

import { Badge } from "@/components/ui/badge";
import { BadgeCheck, TimerOff, Hourglass } from "lucide-react";

export function formatArabicDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("ar-EG", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

/** صيغ الجمع العربية: واحد، اثنان، قلة (٣-١٠)، كثرة (١١+) */
export function arabicCount(n: number, one: string, two: string, few: string, many: string): string {
  if (n === 1) return one;
  if (n === 2) return two;
  if (n >= 3 && n <= 10) return `${n} ${few}`;
  return `${n} ${many}`;
}

/** عدد الأسئلة بصيغة عربية سليمة */
export function questionsCount(n: number): string {
  return arabicCount(n, "سؤال واحد", "سؤالين", "أسئلة", "سؤال");
}

export function AttemptStatusBadge({ status }: { status: "IN_PROGRESS" | "SUBMITTED" | "EXPIRED" }) {
  if (status === "SUBMITTED")
    return (
      <Badge className="gap-1 bg-emerald-600 font-bold text-white hover:bg-emerald-600">
        <BadgeCheck className="h-3.5 w-3.5" /> تم التسليم
      </Badge>
    );
  if (status === "EXPIRED")
    return (
      <Badge className="gap-1 bg-amber-600 font-bold text-white hover:bg-amber-600">
        <TimerOff className="h-3.5 w-3.5" /> انتهى الوقت
      </Badge>
    );
  return (
    <Badge variant="secondary" className="gap-1 font-bold text-amber-700 dark:text-amber-400">
      <Hourglass className="h-3.5 w-3.5" /> جارية
    </Badge>
  );
}

/** لون النسبة حسب الأداء */
export function percentageColor(pct: number | null): string {
  if (pct === null) return "text-muted-foreground";
  if (pct >= 75) return "text-emerald-600 dark:text-emerald-400";
  if (pct >= 50) return "text-amber-600 dark:text-amber-400";
  return "text-destructive";
}

export function percentageBg(pct: number | null): string {
  if (pct === null) return "bg-muted-foreground";
  if (pct >= 75) return "bg-emerald-600";
  if (pct >= 50) return "bg-amber-500";
  return "bg-destructive";
}
