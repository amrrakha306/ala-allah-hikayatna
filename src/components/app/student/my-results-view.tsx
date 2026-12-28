"use client";

// ═══════════════════════════════════════════════════════
// نتايجي: تاريخ كل محاولاتي ودرجاتي
// ═══════════════════════════════════════════════════════

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Trophy, ChevronLeft, FileQuestion } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "@/components/app/router";
import { AttemptStatusBadge, formatArabicDate, percentageBg, percentageColor } from "@/components/app/shared/format";
import type { AttemptSummary } from "@/lib/types";
import { EmptyState } from "@/components/app/shared/empty-state";
import { PageHeading } from "@/components/app/shared/page-heading";
import { CountUp, EASE_SOFT } from "@/components/app/motion";
import { Tilt3D } from "@/components/app/three-d";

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
      <PageHeading
        icon={Trophy}
        title="نتايجي"
        subtitle="كل محاولاتك ودرجاتك في مكان واحد"
      />

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
      ) : attempts && attempts.length > 0 ? (
        <div className="space-y-3">
          {attempts.map((a, i) => (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, y: 22, rotateX: 14 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{ duration: 0.45, delay: Math.min(i * 0.06, 0.32), ease: EASE_SOFT }}
              style={{ transformPerspective: 900 }}
            >
            <Tilt3D
              className="rounded-[24px]"
              max={6}
              onClick={() => a.status !== "IN_PROGRESS" && navigate(`/result/${a.id}`)}
            >
            <Card className="card-3d shine cursor-pointer border-0 shadow-none">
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
                      className={`bar-grow h-full rounded-full ${percentageBg(a.percentage)}`}
                      style={{ width: `${a.percentage ?? 0}%` }}
                    />
                  </div>
                  {a.percentage !== null ? (
                    <span className={`shrink-0 text-lg font-black tabular-nums ${percentageColor(a.percentage)}`}>
                      <CountUp value={a.percentage} />%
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
            </Tilt3D>
            </motion.div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={FileQuestion}
          title="لسه معملتش أي امتحان"
          description="ابدأ أول امتحان وهتلاقي نتيجتك ومراجعة كل سؤال هنا."
          actionLabel="ابدأ"
          onAction={() => navigate("/exams")}
        />
      )}
    </div>
  );
}
