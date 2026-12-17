"use client";

// ═══════════════════════════════════════════════════════
// نظرة عامة: بطاقات أرقام + روابط سريعة
// ═══════════════════════════════════════════════════════

import { useQuery } from "@tanstack/react-query";
import { Users, FileQuestion, ClipboardList, Video, FileText, Plus, ArrowLeft, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "@/components/app/router";
import type { AdminStats } from "@/lib/types";
import { APP_NAME } from "@/components/app/app-shell";
import { CountUp, StaggerGroup, StaggerItem } from "@/components/app/motion";

async function fetchStats(): Promise<AdminStats> {
  const res = await fetch("/api/admin/stats");
  if (!res.ok) throw new Error("فشل تحميل الإحصائيات");
  const data = await res.json();
  return data.stats;
}

export function AdminOverview() {
  const { data: stats, isLoading } = useQuery({ queryKey: ["admin-stats"], queryFn: fetchStats });
  const { navigate } = useRouter();

  const cards = stats
    ? [
        { label: "طالب مسجل", value: stats.studentsCount, icon: Users, href: "/admin/results" },
        { label: "امتحان", value: stats.examsCount, icon: FileQuestion, href: "/admin/exams", extra: `${stats.publishedExams} منشور` },
        { label: "محاولة امتحان", value: stats.attemptsCount, icon: ClipboardList, href: "/admin/results" },
        { label: "محاضرة", value: stats.lecturesCount, icon: Video, href: "/admin/lectures" },
        { label: "ملخص", value: stats.summariesCount, icon: FileText, href: "/admin/summaries" },
      ]
    : [];

  return (
    <div className="space-y-5">
      {/* إجراءات سريعة */}
      <div className="flex flex-wrap gap-2.5">
        <Button onClick={() => navigate("/admin/exams/new")} className="gap-2 rounded-xl font-extrabold shadow-md">
          <Plus className="h-4 w-4" /> امتحان جديد
        </Button>
        <Button onClick={() => navigate("/admin/lectures")} variant="secondary" className="gap-2 rounded-xl font-bold">
          <Video className="h-4 w-4" /> إضافة محاضرة
        </Button>
        <Button onClick={() => navigate("/admin/summaries")} variant="secondary" className="gap-2 rounded-xl font-bold">
          <FileText className="h-4 w-4" /> إضافة ملخص
        </Button>
      </div>

      {/* البطاقات */}
      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : (
        <StaggerGroup className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5" stagger={0.07}>
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <StaggerItem key={c.label} className="h-full">
              <button onClick={() => navigate(c.href)} className="group block h-full w-full text-start">
                <Card className="h-full border-border/70 shadow-sm transition-transform group-hover:-translate-y-1">
                  <CardContent className="flex h-full flex-col justify-between gap-2 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-3xl font-black text-primary">
                        <CountUp value={c.value} />
                      </span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/12 text-primary transition-transform group-hover:scale-110 group-hover:rotate-6">
                        <Icon className="h-5 w-5" />
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground">{c.label}</p>
                      {c.extra && <p className="text-xs text-muted-foreground">{c.extra}</p>}
                    </div>
                  </CardContent>
                </Card>
              </button>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      )}

      {/* متوسط الدرجات لكل امتحان */}
      {stats && stats.perExam.length > 0 && (
        <Card className="border-border/70">
          <CardContent className="p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-black">متوسط الدرجات لكل امتحان</h2>
              <Button variant="ghost" size="sm" onClick={() => navigate("/admin/stats")} className="gap-1 font-bold">
                كل الإحصائيات <ArrowLeft className="h-4 w-4" />
              </Button>
            </div>
            <div className="space-y-2.5">
              {stats.perExam.map((ex) => (
                <div key={ex.examId} className="flex items-center gap-3">
                  <span className="min-w-0 flex-1 truncate text-sm font-bold">{ex.title}</span>
                  <div className="h-2.5 w-24 shrink-0 overflow-hidden rounded-full bg-muted sm:w-40">
                    <div
                      className="bar-grow h-full rounded-full bg-primary transition-all"
                      style={{ width: `${ex.avgPercentage ?? 0}%` }}
                    />
                  </div>
                  <span className="w-14 shrink-0 text-end text-sm font-black text-primary">
                    {ex.avgPercentage !== null ? `${ex.avgPercentage}%` : "—"}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
