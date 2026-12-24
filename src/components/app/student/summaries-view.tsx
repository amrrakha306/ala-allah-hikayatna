"use client";

// ═══════════════════════════════════════════════════════
// صفحة الملخصات: مقسمة بالمادة + بحث + فلتر + ترتيب + عرض PDF
// الكتالوج مفتوح للزائر — التحميل بس يحتاج تسجيل دخول
// ═══════════════════════════════════════════════════════

import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { FileText, BookOpenText, CalendarDays, SearchX } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatArabicDate } from "@/components/app/shared/format";
import { EmptyState } from "@/components/app/shared/empty-state";
import { PageHeading } from "@/components/app/shared/page-heading";
import { useRouter } from "@/components/app/router";
import { useAuth } from "@/components/app/providers";
import { ContentViewer } from "@/components/app/shared/pdf-viewer";
import type { SummaryItem } from "@/lib/types";
import {
  CatalogToolbar,
  filterBySearch,
  filterBySubject,
  sortCatalog,
  uniqueSubjects,
  type CatalogSort,
} from "@/components/app/catalog-controls";
import { fetchSummariesList } from "@/lib/demo-data";
import { arabicCount } from "@/lib/count-label";

export function SummariesView() {
  const { route, navigate } = useRouter();
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("");
  const [sort, setSort] = useState<CatalogSort>("newest");
  const [viewer, setViewer] = useState<{ title: string; url: string } | null>(null);
  const { data: summaries, isLoading, error, refetch } = useQuery({ queryKey: ["summaries"], queryFn: fetchSummariesList });

  // لينك مباشر من الرئيسية: /summaries?open=<id> يفتح الملخص على طول
  const openedRef = useRef<string | null>(null);
  useEffect(() => {
    const openId = route.query.get("open");
    if (!openId || !summaries || openedRef.current === openId) return;
    const item = summaries.find((s) => s.id === openId);
    if (!item?.pdfUrl) return;
    openedRef.current = openId;
    setViewer({ title: item.title, url: item.pdfUrl });
  }, [summaries, route.query]);

  const subjects = useMemo(() => uniqueSubjects(summaries ?? []), [summaries]);

  const filtered = useMemo(() => {
    let list = filterBySearch(summaries ?? [], search);
    list = filterBySubject(list, subject);
    return sortCatalog(list, sort);
  }, [summaries, search, subject, sort]);

  const bySubject = useMemo(() => {
    const map = new Map<string, SummaryItem[]>();
    filtered.forEach((s) => {
      const list = map.get(s.subject) ?? [];
      list.push(s);
      map.set(s.subject, list);
    });
    return [...map.entries()];
  }, [filtered]);

  return (
    <div className="space-y-5">
      <PageHeading
        icon={FileText}
        title="الملخصات"
        subtitle="ملخصات PDF — اقرا من التطبيق أو حمّل على طول"
        aside={
          !isLoading && !error ? (
            <span className="rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">
              {arabicCount((summaries ?? []).length, { one: "ملخص", two: "ملخص", few: "ملخصات" })}
            </span>
          ) : undefined
        }
      />

      {/* بحث + فلتر بالسكشن + ترتيب */}
      <CatalogToolbar
        search={search}
        onSearch={setSearch}
        placeholder="دوّر على ملخص…"
        searchLabel="البحث في الملخصات"
        subjects={subjects}
        subject={subject}
        onSubject={setSubject}
        sort={sort}
        onSort={setSort}
      />

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={SearchX}
          title="حصل خطأ في تحميل الملخصات"
          description="الملخصات مش ظاهرة دلوقتي. جرّب تاني."
          actionLabel="جرّب تاني"
          onAction={() => refetch()}
        />
      ) : bySubject.length > 0 ? (
        bySubject.map(([subjectName, subjectSummaries]) => (
          <section key={subjectName} className="space-y-3" aria-label={`ملخصات ${subjectName}`}>
            <h2 className="flex items-center gap-2 text-base font-black text-primary">
              <span className="h-5 w-1.5 rounded-full bg-primary" />
              {subjectName}
              <span className="text-xs font-bold text-muted-foreground">({subjectSummaries.length})</span>
            </h2>
            <div className="grid gap-3 lg:grid-cols-2">
              {subjectSummaries.map((summary, i) => (
                <motion.div
                  key={summary.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.3, delay: Math.min(i * 0.06, 0.3) }}
                >
                  <Card className="shine h-full border-border/70 shadow-sm">
                    <CardContent className="flex h-full flex-col gap-3 p-4 sm:p-5">
                      <div className="space-y-1">
                        <h3 className="font-black leading-snug">{summary.title}</h3>
                        {summary.description && (
                          <p className="line-clamp-2 text-sm text-muted-foreground">{summary.description}</p>
                        )}
                      </div>

                      <p className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                        <CalendarDays className="h-3.5 w-3.5" /> {formatArabicDate(summary.createdAt)}
                      </p>

                      <div className="mt-auto pt-1">
                        <Button
                          onClick={() => setViewer({ title: summary.title, url: summary.pdfUrl ?? "" })}
                          disabled={!summary.pdfUrl}
                          className="gap-1.5 rounded-xl font-bold"
                        >
                          <BookOpenText className="h-4 w-4" /> اقرا الملخص
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </section>
        ))
      ) : (
        <EmptyState
          icon={SearchX}
          title={
            search || subject
              ? `مفيش نتايج${search ? ` للبحث «${search}»` : ""}`
              : "لسه مفيش ملخصات"
          }
          description={
            search || subject
              ? "جرّب كلمة تانية أو امسح الفلتر."
              : "أول ما ينزل ملخص جديد هتلاقيه هنا."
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

      <ContentViewer
        open={viewer !== null}
        onOpenChange={(open) => !open && setViewer(null)}
        title={viewer?.title ?? ""}
        url={viewer?.url ?? null}
        kind="pdf"
        downloadBlocked={!user}
        onDownloadBlocked={() => {
          setViewer(null);
          navigate(`/login?next=${encodeURIComponent(route.path)}`);
        }}
      />
    </div>
  );
}
