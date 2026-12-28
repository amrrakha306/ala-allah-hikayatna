"use client";

// ═══════════════════════════════════════════════════════
// مكتبة المحتوى: محاضرات / سكاشن / حل شيتات / سنين سابقة
// الكتالوج مفتوح للزائر — الدخول مطلوب لتشغيل الفيديو أو التحميل
// ═══════════════════════════════════════════════════════

import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Play, FileText, CalendarDays, SearchX, type LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "@/components/app/router";
import { useAuth } from "@/components/app/providers";
import { EmptyState } from "@/components/app/shared/empty-state";
import { PageHeading } from "@/components/app/shared/page-heading";
import { formatArabicDate } from "@/components/app/shared/format";
import { ContentViewer } from "@/components/app/shared/pdf-viewer";
import { Reveal3D, Tilt3D } from "@/components/app/three-d";
import { categoryLabel, type MaterialKind } from "@/lib/materials";
import type { LectureItem } from "@/lib/types";
import {
  CatalogToolbar,
  filterBySearch,
  filterBySubject,
  sortCatalog,
  uniqueSubjects,
  type CatalogSort,
} from "@/components/app/catalog-controls";
import { fetchMaterialsList } from "@/lib/demo-data";
import { arabicCount, type CountForms } from "@/lib/count-label";

export interface LibraryTab {
  key: string;
  label: string;
  kinds: MaterialKind[];
}

export function LibraryView({
  title,
  subtitle,
  icon: Icon,
  scope,
  tabs,
  searchPlaceholder,
  emptyLabel,
  unit,
}: {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  scope: "LECTURE" | "SECTION" | "GENERAL";
  tabs: LibraryTab[];
  searchPlaceholder: string;
  emptyLabel: string;
  unit: CountForms;
}) {
  const { route, navigate } = useRouter();
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("");
  const [sort, setSort] = useState<CatalogSort>("newest");
  const [activeTab, setActiveTab] = useState(tabs[0]?.key ?? "");
  const [viewer, setViewer] = useState<{ title: string; url: string; kind: "pdf" | "video" } | null>(null);

  const { data: materials, isLoading, error, refetch } = useQuery({
    queryKey: ["materials", scope],
    queryFn: () => fetchMaterialsList(scope),
  });

  // لينك مباشر من الرئيسية: /lectures?open=<id> يفتح العنصر على طول
  const openedRef = useRef<string | null>(null);
  useEffect(() => {
    const openId = route.query.get("open");
    if (!openId || !materials || openedRef.current === openId) return;
    const item = materials.find((m) => m.id === openId);
    if (!item) return;
    if (item.videoUrl) {
      if (!user) return;
      openedRef.current = openId;
      setViewer({ title: item.title, url: item.videoUrl, kind: "video" });
    } else if (item.pdfUrl) {
      openedRef.current = openId;
      setViewer({ title: item.title, url: item.pdfUrl, kind: "pdf" });
    }
  }, [materials, route.query, user]);

  const activeKinds = tabs.find((t) => t.key === activeTab)?.kinds ?? [];

  const byTab = useMemo(
    () => (materials ?? []).filter((m) => !activeKinds.length || activeKinds.includes(m.kind)),
    [materials, activeKinds]
  );
  const subjects = useMemo(() => uniqueSubjects(byTab), [byTab]);

  const filtered = useMemo(() => {
    let list = filterBySearch(byTab, search);
    list = filterBySubject(list, subject);
    return sortCatalog(list, sort);
  }, [byTab, search, subject, sort]);

  const bySubject = useMemo(() => {
    const map = new Map<string, LectureItem[]>();
    filtered.forEach((m) => {
      const list = map.get(m.subject) ?? [];
      list.push(m);
      map.set(m.subject, list);
    });
    return [...map.entries()];
  }, [filtered]);

  /** الأفعال (فيديو/ملف) تتطلب تسجيل الدخول */
  function requireLogin(nextPath: string) {
    navigate(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  return (
    <div className="space-y-5">
      <PageHeading
        icon={Icon}
        title={title}
        subtitle={subtitle}
        aside={
          !isLoading && !error ? (
            <span className="rounded-full border border-border bg-card px-3 py-1 text-[11.5px] font-bold text-muted-foreground">
              {arabicCount((materials ?? []).length, unit)}
            </span>
          ) : undefined
        }
      />

      {/* التبويبات */}
      {tabs.length > 1 && (
        <div className="nice-scroll -mx-1 flex w-fit gap-0.5 overflow-x-auto rounded-full border border-border/70 bg-card/60 p-1 px-1 backdrop-blur" role="tablist" aria-label={title}>
          {tabs.map((tab) => {
            const isActive = tab.key === activeTab;
            const count = (materials ?? []).filter((m) => tab.kinds.includes(m.kind)).length;
            return (
              <button
                key={tab.key}
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setActiveTab(tab.key);
                  setSubject("");
                }}
                className={`relative whitespace-nowrap rounded-full px-4 py-1.5 text-[13px] font-bold transition-colors ${
                  isActive ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="library-tab-pill"
                    className="absolute inset-0 rounded-full bg-primary shadow-sm"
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
      )}

      {/* بحث + فلتر بالسكشن + ترتيب */}
      <CatalogToolbar
        search={search}
        onSearch={setSearch}
        placeholder={searchPlaceholder}
        searchLabel={searchPlaceholder}
        subjects={subjects}
        subject={subject}
        onSubject={setSubject}
        sort={sort}
        onSort={setSort}
      />

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={SearchX}
          title={`حصل خطأ في تحميل ${emptyLabel}`}
          description="المحتوى مش ظاهر دلوقتي. جرّب تاني."
          actionLabel="جرّب تاني"
          onAction={() => refetch()}
        />
      ) : bySubject.length > 0 ? (
        bySubject.map(([subjectName, items]) => (
          <section key={subjectName} className="space-y-3" aria-label={`${title} — ${subjectName}`}>
            <h2 className="flex items-center gap-2 text-base font-black text-primary">
              <span className="h-5 w-1.5 rounded-full bg-primary" />
              {subjectName}
              <span className="text-xs font-bold text-muted-foreground">({items.length})</span>
            </h2>
            <div className="grid gap-3 lg:grid-cols-2">
              {items.map((item, i) => (
                <Reveal3D key={item.id} delay={Math.min(i * 70, 280)} className="h-full">
                  <Tilt3D className="h-full rounded-[24px]" max={7}>
                  <Card className="card-pro h-full">
                    <CardContent className="flex h-full flex-col gap-3 p-4 sm:p-5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <h3 className="font-display-ar text-[17px] font-black leading-snug text-ink-strong">{item.title}</h3>
                          {item.description && (
                            <p className="line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
                          )}
                        </div>
                        <span className="shrink-0 rounded-lg bg-[#B4762A]/12 px-2 py-1 text-[11px] font-black text-[#9A611F] shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] dark:bg-[#EBC68C]/15 dark:text-[#EBC68C]">
                          {categoryLabel(item.scope, item.kind)}
                        </span>
                      </div>

                      <p className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                        <CalendarDays className="h-3.5 w-3.5" /> {formatArabicDate(item.createdAt)}
                      </p>

                      <div className="mt-auto flex flex-wrap gap-2 pt-1">
                        {item.videoUrl && (
                          <Button
                            onClick={() => {
                              if (!user) return requireLogin(route.path);
                              setViewer({ title: item.title, url: item.videoUrl!, kind: "video" });
                            }}
                            className="gap-1.5 rounded-xl font-bold"
                          >
                            <Play className="h-4 w-4" /> شغّل الفيديو
                          </Button>
                        )}
                        {item.pdfUrl && (
                          <Button
                            onClick={() => setViewer({ title: item.title, url: item.pdfUrl!, kind: "pdf" })}
                            variant={item.videoUrl ? "secondary" : "default"}
                            className="gap-1.5 rounded-xl font-bold"
                          >
                            <FileText className="h-4 w-4" /> افتح الملف
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                  </Tilt3D>
                </Reveal3D>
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
              : `لسه مفيش ${emptyLabel}`
          }
          description={
            search || subject ? "جرّب كلمة تانية أو امسح الفلتر." : "أول ما ينزل محتوى جديد هتلاقيه هنا."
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
        kind={viewer?.kind ?? "pdf"}
        downloadBlocked={!user}
        onDownloadBlocked={() => {
          setViewer(null);
          requireLogin(route.path);
        }}
      />
    </div>
  );
}
