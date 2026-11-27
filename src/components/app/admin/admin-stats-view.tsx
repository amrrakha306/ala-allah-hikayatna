"use client";

// ═══════════════════════════════════════════════════════
// الإحصائيات: بطاقات أرقام + رسم بياني + تفصيل كل امتحان
// ═══════════════════════════════════════════════════════

import { useQuery } from "@tanstack/react-query";
import { Users, ClipboardList, FileQuestion, Library, BarChart3, ChartNoAxesColumn } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { AdminStats } from "@/lib/types";
import { percentageBg, percentageColor } from "@/components/app/shared/format";

async function fetchStats(): Promise<AdminStats> {
  const res = await fetch("/api/admin/stats");
  if (!res.ok) throw new Error("فشل تحميل الإحصائيات");
  const data = await res.json();
  return data.stats;
}

/** قص عنوان الامتحان للرسم البياني */
function shortTitle(t: string): string {
  return t.length > 12 ? `${t.slice(0, 12)}…` : t;
}

export function AdminStatsView() {
  const { data: stats, isLoading, isError } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: fetchStats,
  });

  const cards = stats
    ? [
        { label: "طالب مسجل", value: stats.studentsCount, icon: Users, extra: null as string | null },
        { label: "محاولة امتحان", value: stats.attemptsCount, icon: ClipboardList, extra: null },
        {
          label: "امتحان",
          value: stats.examsCount,
          icon: FileQuestion,
          extra: `${stats.publishedExams} منشور من ${stats.examsCount}`,
        },
        {
          label: "محتوى المنصة",
          value: stats.lecturesCount + stats.summariesCount,
          icon: Library,
          extra: `${stats.lecturesCount} محاضرة • ${stats.summariesCount} ملخص`,
        },
      ]
    : [];

  // الرسم البياني: الامتحانات اللي عليها محاولات فعلاً
  const chartData = (stats?.perExam ?? [])
    .filter((e) => e.attemptsCount > 0)
    .map((e) => ({ short: shortTitle(e.title), avg: e.avgPercentage ?? 0, title: e.title }));

  return (
    <div className="space-y-5">
      {/* الرأس */}
      <div>
        <h2 className="text-lg font-black">الإحصائيات</h2>
        <p className="text-sm text-muted-foreground">نظرة سريعة على أداء المنصة والامتحانات</p>
      </div>

      {isLoading ? (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-80 rounded-2xl" />
          <Skeleton className="h-56 rounded-2xl" />
        </>
      ) : isError || !stats ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <ChartNoAxesColumn className="h-12 w-12 text-destructive/60" />
            <p className="font-bold text-muted-foreground">حصل خطأ في تحميل الإحصائيات — جرّب تاني</p>
          </CardContent>
        </Card>
      ) : stats.perExam.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <FileQuestion className="h-12 w-12 text-muted-foreground/50" />
            <p className="font-bold text-muted-foreground">لسه مفيش امتحانات — الإحصائيات هتظهر أول ما تضيف امتحانات</p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* بطاقات الأرقام */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {cards.map((c) => {
              const Icon = c.icon;
              return (
                <Card key={c.label} className="border-border/70 shadow-sm">
                  <CardContent className="flex h-full flex-col justify-between gap-2 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-3xl font-black text-primary">{c.value}</span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/12 text-primary">
                        <Icon className="h-5 w-5" />
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground">{c.label}</p>
                      {c.extra && <p className="text-xs text-muted-foreground">{c.extra}</p>}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* الرسم البياني: متوسط الدرجات لكل امتحان */}
          <Card className="border-border/70">
            <CardContent className="p-4 sm:p-5">
              <div className="mb-3 flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                <h3 className="font-black">متوسط الدرجات لكل امتحان</h3>
              </div>
              {chartData.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-10 text-center">
                  <ChartNoAxesColumn className="h-10 w-10 text-muted-foreground/50" />
                  <p className="text-sm font-bold text-muted-foreground">
                    لسه مفيش محاولات على الامتحانات — الرسم هيظهر أول ما الطلبة يحلّوا
                  </p>
                </div>
              ) : (
                <div dir="ltr" className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 24 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e0d6c8" />
                      <XAxis
                        dataKey="short"
                        tick={{ fontSize: 11 }}
                        interval={0}
                        angle={-20}
                        textAnchor="end"
                        height={72}
                      />
                      <YAxis
                        domain={[0, 100]}
                        tick={{ fontSize: 11 }}
                        tickFormatter={(v) => `${v}%`}
                      />
                      <Tooltip
                        cursor={{ fill: "rgba(139, 115, 85, 0.08)" }}
                        contentStyle={{
                          direction: "rtl",
                          borderRadius: 12,
                          border: "1px solid #e0d6c8",
                          fontFamily: "inherit",
                          fontSize: 13,
                        }}
                        formatter={(value) => [`${value}%`, "النسبة"]}
                        labelFormatter={(_label, payload) => {
                          const p = payload?.[0]?.payload as { title?: string } | undefined;
                          return p?.title ?? "";
                        }}
                      />
                      <Bar dataKey="avg" fill="#8b7355" radius={[6, 6, 0, 0]} maxBarSize={48} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>

          {/* تفصيل أداء كل امتحان */}
          <Card className="border-border/70">
            <CardContent className="p-4 sm:p-5">
              <h3 className="mb-1 font-black">أداء كل امتحان</h3>
              <p className="mb-2 text-sm text-muted-foreground">عدد المحاولات ومتوسط وأعلى نتيجة</p>
              <div>
                {stats.perExam.map((ex) => (
                  <div
                    key={ex.examId}
                    className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border/60 py-3 last:border-b-0"
                  >
                    <div className="min-w-0 flex-1 sm:basis-52">
                      <p className="truncate font-black">{ex.title}</p>
                      <p className="text-xs font-bold text-primary">{ex.subject}</p>
                    </div>
                    <span className="text-sm font-semibold text-muted-foreground">
                      {ex.attemptsCount} محاولة
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">متوسط</span>
                      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
                        <div
                          className={cn("h-full rounded-full", percentageBg(ex.avgPercentage))}
                          style={{ width: `${ex.avgPercentage ?? 0}%` }}
                        />
                      </div>
                      <span
                        className={cn(
                          "w-12 text-end font-black tabular-nums",
                          percentageColor(ex.avgPercentage)
                        )}
                      >
                        {ex.avgPercentage !== null ? `${ex.avgPercentage}%` : "—"}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-muted-foreground">أعلى نتيجة</span>
                      <span
                        className={cn(
                          "w-12 text-end font-black tabular-nums",
                          percentageColor(ex.bestPercentage)
                        )}
                      >
                        {ex.bestPercentage !== null ? `${ex.bestPercentage}%` : "—"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
