"use client";

// ═══════════════════════════════════════════════════════
// صفحة الامتحانات: الكتالوج العام (بدون تسجيل للعرض)
// بحث + فلتر بالسكشن + ترتيب + تجميع بالمادة
// ═══════════════════════════════════════════════════════

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  FileQuestion,
  Clock,
  ListChecks,
  Repeat,
  Trophy,
  SearchX,
  ChevronLeft,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/components/app/router";
import type { ExamListItem } from "@/lib/types";
import { percentageColor, questionsCount } from "@/components/app/shared/format";
import { EmptyState } from "@/components/app/shared/empty-state";
import { PageHeading } from "@/components/app/shared/page-heading";
import { StaggerGroup, StaggerItem } from "@/components/app/motion";
import {
  CatalogToolbar,
  filterBySearch,
  filterBySubject,
  sortCatalog,
  uniqueSubjects,
  type CatalogSort,
} from "@/components/app/catalog-controls";
import { fetchExamsList } from "@/lib/demo-data";
import { arabicCount } from "@/lib/count-label";

export function ExamsView() {
  const { navigate } = useRouter();
  const [scope, setScope] = useState<"ALL" | "LECTURE" | "SECTION">("ALL");
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("");
  const [sort, setSort] = useState<CatalogSort>("newest");
  const { data: exams, isLoading, error, refetch } = useQuery({ queryKey: ["exams"], queryFn: fetchExamsList });

  const byScope = useMemo(
    () => (exams ?? []).filter((exam) => scope === "ALL" || exam.scope === scope),
    [exams, scope]
  );
  const subjects = useMemo(() => uniqueSubjects(byScope), [byScope]);

  // ترتيب الفلترة: بحث → سكشن → ترتيب
  const shown = useMemo(() => {
    let list = filterBySearch(byScope, search);
    list = filterBySubject(list, subject);
    return sortCatalog(list, sort);
  }, [byScope, search, subject, sort]);

  // تجميع حسب المادة
  const bySubject = new Map<string, ExamListItem[]>();
  shown.forEach((exam) => {
    const list = bySubject.get(exam.subject) ?? [];
    list.push(exam);
    bySubject.set(exam.subject, list);
  });

  return (
    <div className="space-y-5">
      <PageHeading
        icon={FileQuestion}
        title="الامتحانات"
        subtitle="اختار امتحان وابدأ — النتيجة على طول بعد التسليم"
        aside={
          !isLoading && !error ? (
            <span className="rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">
              {arabicCount((exams ?? []).length, { one: "امتحان", two: "امتحان", few: "امتحانات" })}
            </span>
          ) : undefined
        }
      />

      {/* فلتر: امتحانات المحاضرات / السكاشن */}
      <div className="nice-scroll -mx-1 flex gap-1.5 overflow-x-auto px-1" role="tablist" aria-label="نوع الامتحان">
        {([
          { key: "ALL", label: "الكل" },
          { key: "LECTURE", label: "امتحانات المحاضرات" },
          { key: "SECTION", label: "امتحانات السكاشن" },
        ] as const).map((tab) => {
          const isActive = scope === tab.key;
          const count = tab.key === "ALL" ? (exams ?? []).length : (exams ?? []).filter((e) => e.scope === tab.key).length;
          return (
            <button
              key={tab.key}
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                setScope(tab.key);
                setSubject("");
              }}
              className={`relative whitespace-nowrap rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
                isActive
                  ? "text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/70 hover:text-foreground"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="exam-scope-pill"
                  className="absolute inset-0 rounded-xl bg-primary shadow-sm"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative z-10">
                {tab.label}
                {count > 0 && <span className="ms-1.5 text-xs opacity-70">({count})</span>}
              </span>
            </button>
          );
        })}
      </div>

      {/* بحث + فلتر بالسكشن + ترتيب */}
      <CatalogToolbar
        search={search}
        onSearch={setSearch}
        placeholder="دوّر على امتحان…"
        searchLabel="البحث في الامتحانات"
        subjects={subjects}
        subject={subject}
        onSubject={setSubject}
        sort={sort}
        onSort={setSort}
      />

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-36 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={SearchX}
          title="حصل خطأ في تحميل الامتحانات"
          description="الامتحانات مش ظاهرة دلوقتي. جرّب تاني."
          actionLabel="جرّب تاني"
          onAction={() => refetch()}
        />
      ) : bySubject.size > 0 ? (
        [...bySubject.entries()].map(([subjectName, subjectExams]) => (
          <section key={subjectName} className="space-y-3" aria-label={`امتحانات ${subjectName}`}>
            <h2 className="flex items-center gap-2 text-base font-black text-primary">
              <span className="h-5 w-1.5 rounded-full bg-primary" />
              {subjectName}
              <span className="text-xs font-bold text-muted-foreground">({subjectExams.length})</span>
            </h2>
            <StaggerGroup className="grid gap-3 lg:grid-cols-2" stagger={0.06}>
              {subjectExams.map((exam) => {
                const exhausted = exam.myAttemptsUsed >= exam.maxAttempts && !exam.hasActiveAttempt;
                return (
                  <StaggerItem key={exam.id} className="h-full">
                  <motion.div
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.995 }}
                    transition={{ type: "spring", stiffness: 320, damping: 24 }}
                    className="h-full"
                  >
                  <Card
                    className="shine group h-full cursor-pointer border-border/70 shadow-sm"
                    onClick={() => navigate(`/exam/${exam.id}`)}
                  >
                    <CardContent className="space-y-3 p-4 sm:p-5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 space-y-1">
                          <span className="inline-block rounded-lg bg-primary/10 px-2 py-0.5 text-[11px] font-bold text-primary">
                            {exam.scope === "SECTION" ? "امتحان سكشن" : "امتحان محاضرة"}
                          </span>
                          <h3 className="font-black leading-snug">{exam.title}</h3>
                        </div>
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
                      {exhausted ? (
                        <p className="rounded-lg bg-muted px-3 py-2 text-xs font-bold text-muted-foreground">
                          خلصت محاولاتك — تقدر تشوف نتايجك بس
                        </p>
                      ) : (
                        <div className="flex items-center justify-between border-t border-border/70 pt-3">
                          <span className="text-[12px] font-bold text-primary">
                            {exam.hasActiveAttempt ? "كمّل محاولتك" : "ابدأ الامتحان"}
                          </span>
                          <span className="grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                            <ChevronLeft className="h-4 w-4" />
                          </span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                  </motion.div>
                  </StaggerItem>
                );
              })}
            </StaggerGroup>
          </section>
        ))
      ) : (
        <EmptyState
          icon={FileQuestion}
          title={search || subject ? "مفيش نتايج للفلتر الحالي" : "مفيش امتحانات منشورة لسه"}
          description={
            search || subject
              ? "جرّب كلمة تانية أو امسح الفلتر."
              : "أول ما ينزل امتحان جديد هتلاقيه هنا. تقدر ترجع للرئيسية وتشوف المحاضرات والملخصات."
          }
          actionLabel={search || subject ? "امسح الفلتر" : "رجّع للرئيسية"}
          onAction={() => {
            if (search || subject) {
              setSearch("");
              setSubject("");
            } else {
              navigate("/");
            }
          }}
        />
      )}
    </div>
  );
}
