"use client";

// ═══════════════════════════════════════════════════════
// نتايجي: تاريخ كل محاولاتي ودرجاتي
// ═══════════════════════════════════════════════════════

import { useQuery } from "@tanstack/react-query";
import { Trophy, ChevronLeft, FileQuestion } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/components/app/router";
import { AttemptStatusBadge, formatArabicDate, percentageBg, percentageColor } from "@/components/app/shared/format";
import type { AttemptSummary } from "@/lib/types";

async function fetchMyAttempts(): Promise<AttemptSummary[]> {
  const res = await fetch("/api/my/attempts");
  if (!res.ok) throw new Error("فشل تحميل النتايج");
  const data = await res.json();
  return data.attempts;
}

export function MyResultsView() {
  const { navigate } = useRouter();
  const { data: attempts, isLoading } = useQuery({ queryKey: ["my-attempts"], queryFn: fetchMyAttempts });

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/12 text-primary">
          <Trophy className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-xl font-black md:text-2xl">نتايجي</h1>
          <p className="text-sm text-muted-foreground">كل محاولاتك ودرجاتك في مكان واحد</p>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
      ) : attempts && attempts.length > 0 ? (
        <div className="space-y-3">
          {attempts.map((a) => (
            <Card
              key={a.id}
              className="cursor-pointer border-border/70 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
              onClick={() => a.status !== "IN_PROGRESS" && navigate(`/result/${a.id}`)}
            >
              <CardContent className="space-y-3 p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate font-black">{a.examTitle}</h3>
                    <p className="text-xs font-bold text-primary">{a.examSubject}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <AttemptStatusBadge status={a.status} />
                    {a.status !== "IN_PROGRESS" && <ChevronLeft className="h-5 w-5 text-muted-foreground" />}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
                    <div
                      className={`h-full rounded-full ${percentageBg(a.percentage)}`}
                      style={{ width: `${a.percentage ?? 0}%` }}
                    />
                  </div>
                  {a.percentage !== null ? (
                    <span className={`shrink-0 text-lg font-black tabular-nums ${percentageColor(a.percentage)}`}>
                      {a.percentage}%
                    </span>
                  ) : (
                    <span className="shrink-0 text-sm font-bold text-muted-foreground">لسه شغالة</span>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-bold text-muted-foreground">
                  <span>{formatArabicDate(a.startedAt)}</span>
                  {a.score !== null && (
                    <span>
                      {a.score} من {a.totalPoints} درجة
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <FileQuestion className="h-12 w-12 text-muted-foreground/50" />
            <p className="font-bold text-muted-foreground">لسه معملتش أي امتحان — يلا ابدأ!</p>
            <Button onClick={() => navigate("/exams")} className="rounded-xl font-bold">
              الامتحانات المتاحة
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
