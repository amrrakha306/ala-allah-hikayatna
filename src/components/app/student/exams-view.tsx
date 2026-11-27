"use client";

// ═══════════════════════════════════════════════════════
// صفحة الامتحانات: المنشورة فقط، مقسمة بالمادة
// ═══════════════════════════════════════════════════════

import { useQuery } from "@tanstack/react-query";
import { FileQuestion, Clock, ListChecks, Repeat, Trophy, SearchX, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/components/app/router";
import type { ExamListItem } from "@/lib/types";
import { percentageColor, questionsCount } from "@/components/app/shared/format";

async function fetchExams(): Promise<ExamListItem[]> {
  const res = await fetch("/api/exams");
  if (!res.ok) throw new Error("فشل تحميل الامتحانات");
  const data = await res.json();
  return data.exams;
}

export function ExamsView() {
  const { navigate } = useRouter();
  const { data: exams, isLoading, error } = useQuery({ queryKey: ["exams"], queryFn: fetchExams });

  // تجميع حسب المادة
  const bySubject = new Map<string, ExamListItem[]>();
  (exams ?? []).forEach((exam) => {
    const list = bySubject.get(exam.subject) ?? [];
    list.push(exam);
    bySubject.set(exam.subject, list);
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/12 text-primary">
          <FileQuestion className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-xl font-black md:text-2xl">الامتحانات</h1>
          <p className="text-sm text-muted-foreground">اختار امتحان وابدأ — النتيجة على طول بعد التسليم</p>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-36 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <SearchX className="h-12 w-12 text-muted-foreground/50" />
            <p className="font-bold text-muted-foreground">حصل خطأ في تحميل الامتحانات — جرّب تاني</p>
            <Button onClick={() => location.reload()} variant="secondary" className="rounded-xl font-bold">
              <Loader2 className="h-4 w-4" /> إعادة المحاولة
            </Button>
          </CardContent>
        </Card>
      ) : exams && exams.length > 0 ? (
        [...bySubject.entries()].map(([subject, subjectExams]) => (
          <section key={subject} className="space-y-3" aria-label={`امتحانات ${subject}`}>
            <h2 className="flex items-center gap-2 text-base font-black text-primary">
              <span className="h-5 w-1.5 rounded-full bg-primary" />
              {subject}
              <span className="text-xs font-bold text-muted-foreground">({subjectExams.length})</span>
            </h2>
            <div className="grid gap-3 lg:grid-cols-2">
              {subjectExams.map((exam) => {
                const exhausted = exam.myAttemptsUsed >= exam.maxAttempts && !exam.hasActiveAttempt;
                return (
                  <Card
                    key={exam.id}
                    className="cursor-pointer border-border/70 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                    onClick={() => navigate(`/exam/${exam.id}`)}
                  >
                    <CardContent className="space-y-3 p-4 sm:p-5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-black leading-snug">{exam.title}</h3>
                        {exam.hasActiveAttempt ? (
                          <span className="shrink-0 rounded-lg bg-amber-500/15 px-2 py-1 text-xs font-black text-amber-700 dark:text-amber-400">
                            في محاولة جارية
                          </span>
                        ) : exam.bestScore != null ? (
                          <span className={`shrink-0 text-sm font-black ${percentageColor(exam.bestScore)}`}>
                            أفضل: {exam.bestScore}%
                          </span>
                        ) : null}
                      </div>
                      {exam.description && (
                        <p className="line-clamp-2 text-sm text-muted-foreground">{exam.description}</p>
                      )}
                      <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1.5 font-semibold">
                          <ListChecks className="h-4 w-4" /> {questionsCount(exam.questionCount)}
                        </span>
                        <span className="flex items-center gap-1.5 font-semibold">
                          <Clock className="h-4 w-4" /> {exam.durationMin} دقيقة
                        </span>
                        <span className="flex items-center gap-1.5 font-semibold">
                          <Repeat className="h-4 w-4" /> <span dir="ltr" className="tabular-nums">{exam.myAttemptsUsed}/{exam.maxAttempts}</span> محاولة
                        </span>
                        {exam.totalPoints > 0 && (
                          <span className="flex items-center gap-1.5 font-semibold">
                            <Trophy className="h-4 w-4" /> {exam.totalPoints} درجة
                          </span>
                        )}
                      </div>
                      {exhausted && (
                        <p className="rounded-lg bg-muted px-3 py-2 text-xs font-bold text-muted-foreground">
                          خلصت محاولاتك — تقدر تشوف نتايجك بس
                        </p>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </section>
        ))
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <FileQuestion className="h-12 w-12 text-muted-foreground/50" />
            <p className="font-bold text-muted-foreground">مفيش امتحانات منشورة لسه — استنى الأدمن يضيف 👀</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
