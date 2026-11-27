"use client";

// ═══════════════════════════════════════════════════════
// صفحة المحاضرات: مقسمة بالمادة + بحث + فيديو/PDF
// ═══════════════════════════════════════════════════════

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Video, Search, X, Play, FileText, CalendarDays, SearchX } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "@/components/app/router";
import { formatArabicDate } from "@/components/app/shared/format";
import { ContentViewer } from "@/components/app/shared/pdf-viewer";
import type { LectureItem } from "@/lib/types";

async function fetchLectures(): Promise<LectureItem[]> {
  const res = await fetch("/api/lectures");
  if (!res.ok) throw new Error("فشل تحميل المحاضرات");
  const data = await res.json();
  return data.lectures;
}

export function LecturesView() {
  const [search, setSearch] = useState("");
  const [viewer, setViewer] = useState<{ title: string; url: string; kind: "pdf" | "video" } | null>(null);
  const { data: lectures, isLoading } = useQuery({ queryKey: ["lectures"], queryFn: fetchLectures });

  // بحث محلي في العنوان والوصف والمادة
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return lectures ?? [];
    return (lectures ?? []).filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        (l.description ?? "").toLowerCase().includes(q) ||
        l.subject.toLowerCase().includes(q)
    );
  }, [lectures, search]);

  // تجميع حسب المادة
  const bySubject = useMemo(() => {
    const map = new Map<string, LectureItem[]>();
    filtered.forEach((l) => {
      const list = map.get(l.subject) ?? [];
      list.push(l);
      map.set(l.subject, list);
    });
    return [...map.entries()];
  }, [filtered]);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/12 text-primary">
          <Video className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-xl font-black md:text-2xl">المحاضرات</h1>
          <p className="text-sm text-muted-foreground">محاضرات المادة — فيديو وPDF في مكان واحد</p>
        </div>
      </div>

      {/* البحث */}
      <div className="relative max-w-xl">
        <Search className="absolute start-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="دوّر على محاضرة…"
          className="h-12 rounded-xl ps-11 text-base"
          aria-label="البحث في المحاضرات"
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
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      ) : bySubject.length > 0 ? (
        bySubject.map(([subject, subjectLectures]) => (
          <section key={subject} className="space-y-3" aria-label={`محاضرات ${subject}`}>
            <h2 className="flex items-center gap-2 text-base font-black text-primary">
              <span className="h-5 w-1.5 rounded-full bg-primary" />
              {subject}
              <span className="text-xs font-bold text-muted-foreground">({subjectLectures.length})</span>
            </h2>
            <div className="grid gap-3 lg:grid-cols-2">
              {subjectLectures.map((lecture, i) => (
                <motion.div
                  key={lecture.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: Math.min(i * 0.06, 0.3) }}
                >
                  <Card className="h-full border-border/70 shadow-sm">
                    <CardContent className="flex h-full flex-col gap-3 p-4 sm:p-5">
                      <div className="space-y-1">
                        <h3 className="font-black leading-snug">{lecture.title}</h3>
                        {lecture.description && (
                          <p className="line-clamp-2 text-sm text-muted-foreground">{lecture.description}</p>
                        )}
                      </div>

                      <p className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                        <CalendarDays className="h-3.5 w-3.5" /> {formatArabicDate(lecture.createdAt)}
                      </p>

                      <div className="mt-auto flex flex-wrap gap-2 pt-1">
                        {lecture.videoUrl && (
                          <Button
                            onClick={() => setViewer({ title: lecture.title, url: lecture.videoUrl!, kind: "video" })}
                            className="gap-1.5 rounded-xl font-bold"
                          >
                            <Play className="h-4 w-4" /> شغّل الفيديو
                          </Button>
                        )}
                        {lecture.pdfUrl && (
                          <Button
                            onClick={() => setViewer({ title: lecture.title, url: lecture.pdfUrl!, kind: "pdf" })}
                            variant={lecture.videoUrl ? "secondary" : "default"}
                            className="gap-1.5 rounded-xl font-bold"
                          >
                            <FileText className="h-4 w-4" /> ملف PDF
                          </Button>
                        )}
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
              {search ? `مفيش نتايج للبحث «${search}»` : "لسه مفيش محاضرات — استنى الأدمن يضيف 📚"}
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
        kind={viewer?.kind ?? "pdf"}
      />
    </div>
  );
}
