"use client";

// ═══════════════════════════════════════════════════════
// إدارة الملخصات (أدمن): قائمة + إضافة/تعديل/حذف
// ═══════════════════════════════════════════════════════

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, FileText, Pencil, Trash2 } from "lucide-react";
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
import type { SummaryItem } from "@/lib/types";

async function fetchSummaries(): Promise<SummaryItem[]> {
  const res = await fetch("/api/summaries");
  if (!res.ok) throw new Error("فشل تحميل الملخصات");
  const data = await res.json();
  return data.summaries;
}

export function AdminSummariesView() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<ContentDraft | null>(null);
  const [viewer, setViewer] = useState<{ title: string; url: string } | null>(null);

  const { data: summaries, isLoading } = useQuery({ queryKey: ["summaries"], queryFn: fetchSummaries });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["summaries"] });
    queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
  };

  const save = useMutation({
    mutationFn: async (draft: ContentDraft) => {
      const payload = {
        title: draft.title,
        subject: draft.subject,
        description: draft.description || null,
        pdfUrl: draft.pdfUrl.trim() || null,
      };
      const res = draft.id
        ? await fetch(`/api/admin/summaries/${draft.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch("/api/admin/summaries", {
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
      const res = await fetch(`/api/admin/summaries/${id}`, { method: "DELETE" });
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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-black">إدارة الملخصات</h2>
          <p className="text-sm text-muted-foreground">ملخصات PDF للطلبة — عرض داخل التطبيق والتحميل</p>
        </div>
        <Button onClick={() => setEditing(emptyContentDraft())} className="gap-2 rounded-xl font-extrabold shadow-md">
          <Plus className="h-4 w-4" /> ملخص جديد
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(2)].map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : !summaries || summaries.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <FileText className="h-12 w-12 text-muted-foreground/50" />
            <p className="font-bold text-muted-foreground">لسه مفيش ملخصات — ضيف أول واحد!</p>
            <Button onClick={() => setEditing(emptyContentDraft())} className="gap-2 rounded-xl font-bold">
              <Plus className="h-4 w-4" /> أول ملخص
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {summaries.map((summary) => (
            <Card key={summary.id} className="border-border/70 shadow-sm">
              <CardContent className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-black leading-snug">{summary.title}</h3>
                    <p className="text-sm font-bold text-primary">{summary.subject}</p>
                    {summary.description && (
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{summary.description}</p>
                    )}
                  </div>
                  <span className="shrink-0 text-xs font-bold text-muted-foreground">
                    {formatArabicDate(summary.createdAt)}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 border-t border-border/60 pt-3">
                  <Button
                    size="sm"
                    variant="secondary"
                    className="gap-1.5 rounded-xl font-bold"
                    onClick={() => setViewer({ title: summary.title, url: summary.pdfUrl ?? "" })}
                    disabled={!summary.pdfUrl}
                  >
                    <FileText className="h-4 w-4" /> معاينة
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="gap-1.5 rounded-xl font-bold"
                    onClick={() =>
                      setEditing({
                        id: summary.id,
                        title: summary.title,
                        subject: summary.subject,
                        description: summary.description ?? "",
                        videoUrl: "",
                        pdfUrl: summary.pdfUrl ?? "",
                        scope: "GENERAL",
                        kind: "FILE",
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
                        <AlertDialogTitle>تحذف «{summary.title}»؟</AlertDialogTitle>
                        <AlertDialogDescription>الحذف نهائي ومش بيرجع.</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="font-bold">إلغاء</AlertDialogCancel>
                        <AlertDialogAction
                          className="bg-destructive font-bold hover:bg-destructive/90"
                          onClick={() => remove.mutate(summary.id)}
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
          kind="summary"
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
        kind="pdf"
      />
    </div>
  );
}
