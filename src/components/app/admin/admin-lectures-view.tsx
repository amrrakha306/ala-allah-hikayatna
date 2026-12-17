"use client";

// ═══════════════════════════════════════════════════════
// إدارة المحتوى (أدمن): محاضرات، سكاشن، حل شيتات، سنين سابقة
// قائمة + تبويبات + إضافة/تعديل/حذف
// ═══════════════════════════════════════════════════════

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Layers, Pencil, Trash2, FileText, Youtube } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { formatArabicDate } from "@/components/app/shared/format";
import { ContentViewer } from "@/components/app/shared/pdf-viewer";
import { ContentFormDialog, emptyContentDraft, type ContentDraft } from "@/components/app/admin/content-form-dialog";
import { categoryLabel, type MaterialKind, type MaterialScope } from "@/lib/materials";
import type { LectureItem } from "@/lib/types";

const FILTERS: { key: string; label: string; scope?: MaterialScope; kinds?: MaterialKind[] }[] = [
  { key: "all", label: "الكل" },
  { key: "lectures", label: "محاضرات", scope: "LECTURE" },
  { key: "sections", label: "سكاشن", scope: "SECTION" },
  { key: "sheets", label: "حل شيتات", kinds: ["SHEET"] },
  { key: "papers", label: "سنين سابقة", kinds: ["PAST"] },
];

async function fetchMaterials(): Promise<LectureItem[]> {
  const res = await fetch("/api/lectures");
  if (!res.ok) throw new Error("فشل تحميل المحتوى");
  const data = await res.json();
  return data.lectures;
}

export function AdminLecturesView() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<ContentDraft | null>(null);
  const [filter, setFilter] = useState("all");
  const [viewer, setViewer] = useState<{ title: string; url: string; kind: "pdf" | "video" } | null>(null);

  const { data: materials, isLoading } = useQuery({ queryKey: ["lectures"], queryFn: fetchMaterials });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["lectures"] });
    queryClient.invalidateQueries({ queryKey: ["materials"] });
    queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
  };

  const activeFilter = FILTERS.find((f) => f.key === filter) ?? FILTERS[0];
  const shown = (materials ?? []).filter((m) => {
    if (activeFilter.scope && m.scope !== activeFilter.scope) return false;
    if (activeFilter.kinds && !activeFilter.kinds.includes(m.kind)) return false;
    return true;
  });

  const save = useMutation({
    mutationFn: async (draft: ContentDraft) => {
      const payload = {
        title: draft.title,
        subject: draft.subject,
        description: draft.description || null,
        videoUrl: draft.videoUrl.trim() || null,
        pdfUrl: draft.pdfUrl.trim() || null,
        scope: draft.scope,
        kind: draft.kind,
      };
      const res = draft.id
        ? await fetch(`/api/admin/lectures/${draft.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch("/api/admin/lectures", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "حصل خطأ");
      return data;
    },
    onSuccess: () => {
      invalidate();
      setEditing(null);
      toast({ title: "اتحفظت ✅" });
    },
    onError: (err) => toast({ title: err.message, variant: "destructive" }),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/admin/lectures/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "حصل خطأ");
      return data;
    },
    onSuccess: () => {
      invalidate();
      toast({ title: "اتمسح 🗑️" });
    },
    onError: (err) => toast({ title: err.message, variant: "destructive" }),
  });

  function startNew() {
    const scope: MaterialScope = activeFilter.scope ?? "LECTURE";
    const kind: MaterialKind = activeFilter.kinds?.[0] ?? "FILE";
    setEditing(emptyContentDraft({ scope, kind }));
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-black">إدارة المحتوى</h2>
          <p className="text-sm text-muted-foreground">
            محاضرات وسكاشن (ملفات وفيديوهات)، حل شيتات، وأسئلة سنين سابقة
          </p>
        </div>
        <Button onClick={startNew} className="gap-2 rounded-xl font-extrabold shadow-md">
          <Plus className="h-4 w-4" /> محتوى جديد
        </Button>
      </div>

      {/* التبويبات */}
      <div className="nice-scroll -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1" role="tablist" aria-label="نوع المحتوى">
        {FILTERS.map((tab) => {
          const isActive = filter === tab.key;
          const count = (materials ?? []).filter((m) => {
            if (tab.scope && m.scope !== tab.scope) return false;
            if (tab.kinds && !tab.kinds.includes(m.kind)) return false;
            return true;
          }).length;
          return (
            <button
              key={tab.key}
              role="tab"
              aria-selected={isActive}
              onClick={() => setFilter(tab.key)}
              className={`whitespace-nowrap rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-muted text-muted-foreground hover:bg-muted/70 hover:text-foreground"
              }`}
            >
              {tab.label}
              {count > 0 && <span className="ms-1.5 text-xs opacity-70">({count})</span>}
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(2)].map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      ) : shown.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <Layers className="h-12 w-12 text-muted-foreground/50" />
            <p className="font-bold text-muted-foreground">لسه مفيش محتوى في القسم ده — ضيف أول واحد!</p>
            <Button onClick={startNew} className="gap-2 rounded-xl font-bold">
              <Plus className="h-4 w-4" /> أضف محتوى
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {shown.map((item) => (
            <Card key={item.id} className="border-border/70 shadow-sm">
              <CardContent className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="inline-block rounded-lg bg-primary/10 px-2 py-0.5 text-[11px] font-bold text-primary">
                      {categoryLabel(item.scope, item.kind)}
                    </span>
                    <h3 className="mt-1 font-black leading-snug">{item.title}</h3>
                    <p className="text-sm font-bold text-primary">{item.subject}</p>
                    {item.description && (
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
                    )}
                  </div>
                  <span className="shrink-0 text-xs font-bold text-muted-foreground">
                    {formatArabicDate(item.createdAt)}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 border-t border-border/60 pt-3">
                  {item.videoUrl && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="gap-1.5 rounded-xl font-bold"
                      onClick={() => setViewer({ title: item.title, url: item.videoUrl!, kind: "video" })}
                    >
                      <Youtube className="h-4 w-4" /> معاينة الفيديو
                    </Button>
                  )}
                  {item.pdfUrl && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="gap-1.5 rounded-xl font-bold"
                      onClick={() => setViewer({ title: item.title, url: item.pdfUrl!, kind: "pdf" })}
                    >
                      <FileText className="h-4 w-4" /> معاينة الملف
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="secondary"
                    className="gap-1.5 rounded-xl font-bold"
                    onClick={() =>
                      setEditing({
                        id: item.id,
                        title: item.title,
                        subject: item.subject,
                        description: item.description ?? "",
                        videoUrl: item.videoUrl ?? "",
                        pdfUrl: item.pdfUrl ?? "",
                        scope: item.scope,
                        kind: item.kind,
                      })
                    }
                  >
                    <Pencil className="h-4 w-4" /> تعديل
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button size="sm" variant="destructive" className="gap-1.5 rounded-xl font-bold">
                        <Trash2 className="h-4 w-4" /> حذف
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>تحذف «{item.title}»؟</AlertDialogTitle>
                        <AlertDialogDescription>الحذف نهائي ومش بيرجع.</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="font-bold">إلغاء</AlertDialogCancel>
                        <AlertDialogAction
                          className="bg-destructive font-bold hover:bg-destructive/90"
                          onClick={() => remove.mutate(item.id)}
                        >
                          احذفه
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {editing && (
        <ContentFormDialog
          key={editing.id ?? "new"}
          kind="lecture"
          draft={editing}
          onClose={() => setEditing(null)}
          onSave={(d) => save.mutate(d)}
          saving={save.isPending}
        />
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
