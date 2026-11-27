"use client";

// ═══════════════════════════════════════════════════════
// صفحة الملخصات: مقسمة بالمادة + بحث + عرض PDF داخل التطبيق
// ═══════════════════════════════════════════════════════

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { FileText, Search, X, BookOpenText, CalendarDays, SearchX } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatArabicDate } from "@/components/app/shared/format";
import { ContentViewer } from "@/components/app/shared/pdf-viewer";
import type { SummaryItem } from "@/lib/types";

async function fetchSummaries(): Promise<SummaryItem[]> {
  const res = await fetch("/api/summaries");
  if (!res.ok) throw new Error("فشل تحميل الملخصات");
  const data = await res.json();
  return data.summaries;
}

export function SummariesView() {
  const [search, setSearch] = useState("");
  const [viewer, setViewer] = useState<{ title: string; url: string } | null>(null);
  const { data: summaries, isLoading } = useQuery({ queryKey: ["summaries"], queryFn: fetchSummaries });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return summaries ?? [];
    return (summaries ?? []).filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        (s.description ?? "").toLowerCase().includes(q) ||
        s.subject.toLowerCase().includes(q)
    );
  }, [summaries, search]);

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
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/12 text-primary">
          <FileText className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-xl font-black md:text-2xl">الملخصات</h1>
          <p className="text-sm text-muted-foreground">ملخصات PDF — اقرا من التطبيق أو حمّل على طول</p>
        </div>
      </div>

      {/* البحث */}
      <div className="relative max-w-xl">
        <Search className="absolute start-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="دوّر على ملخص…"
          className="h-12 rounded-xl ps-11 text-base"
          aria-label="البحث في الملخصات"
        />
        {search && (
          <button
            onClick={() => setSearch("")}
            className="absolute end-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-muted-foreground hover:bg-muted"
            aria-label="مسح البحث"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : bySubject.length > 0 ? (
        bySubject.map(([subject, subjectSummaries]) => (
          <section key={subject} className="space-y-3" aria-label={`ملخصات ${subject}`}>
            <h2 className="flex items-center gap-2 text-base font-black text-primary">
              <span className="h-5 w-1.5 rounded-full bg-primary" />
              {subject}
              <span className="text-xs font-bold text-muted-foreground">({subjectSummaries.length})</span>
            </h2>
            <div className="grid gap-3 lg:grid-cols-2">
              {subjectSummaries.map((summary, i) => (
                <motion.div
                  key={summary.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: Math.min(i * 0.06, 0.3) }}
                >
                  <Card className="h-full border-border/70 shadow-sm">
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
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <SearchX className="h-12 w-12 text-muted-foreground/50" />
            <p className="font-bold text-muted-foreground">
              {search ? `مفيش نتايج للبحث «${search}»` : "لسه مفيش ملخصات — استنى الأدمن يضيف 📝"}
            </p>
            {search && (
              <Button onClick={() => setSearch("")} variant="secondary" className="rounded-xl font-bold">
                امسح البحث
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      <ContentViewer
        open={viewer !== null}
        onOpenChange={(open) => !open && setViewer(null)}
        title={viewer?.title ?? ""}
        url={viewer?.url ?? null}
        kind="pdf"
      />
    </div>
  );
}
