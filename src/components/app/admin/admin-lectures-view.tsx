"use client";

// ═══════════════════════════════════════════════════════
// إدارة المحاضرات (أدمن): قائمة + إضافة/تعديل/حذف
// ═══════════════════════════════════════════════════════

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Video, Pencil, Trash2, FileText, Youtube } from "lucide-react";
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
import type { LectureItem } from "@/lib/types";

async function fetchLectures(): Promise<LectureItem[]> {
  const res = await fetch("/api/lectures");
  if (!res.ok) throw new Error("فشل تحميل المحاضرات");
  const data = await res.json();
  return data.lectures;
}

export function AdminLecturesView() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<ContentDraft | null>(null);
  const [viewer, setViewer] = useState<{ title: string; url: string; kind: "pdf" | "video" } | null>(null);

  const { data: lectures, isLoading } = useQuery({ queryKey: ["lectures"], queryFn: fetchLectures });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["lectures"] });
    queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
  };

  const save = useMutation({
    mutationFn: async (draft: ContentDraft) => {
      const payload = {
        title: draft.title,
        subject: draft.subject,
        description: draft.description || null,
        videoUrl: draft.videoUrl.trim() || null,
        pdfUrl: draft.pdfUrl.trim() || null,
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
      toast({ title: "اتمسحت 🗑️" });
    },
    onError: (err) => toast({ title: err.message, variant: "destructive" }),
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-black">إدارة المحاضرات</h2>
          <p className="text-sm text-muted-foreground">ضيف محاضرات بالفيديو أو PDF للطلبة</p>
        </div>
        <Button onClick={() => setEditing(emptyContentDraft())} className="gap-2 rounded-xl font-extrabold shadow-md">
          <Plus className="h-4 w-4" /> محاضرة جديدة
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(2)].map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      ) : !lectures || lectures.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <Video className="h-12 w-12 text-muted-foreground/50" />
            <p className="font-bold text-muted-foreground">لسه مفيش محاضرات — ضيف أول واحدة!</p>
            <Button onClick={() => setEditing(emptyContentDraft())} className="gap-2 rounded-xl font-bold">
              <Plus className="h-4 w-4" /> أول محاضرة
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {lectures.map((lecture) => (
            <Card key={lecture.id} className="border-border/70 shadow-sm">
              <CardContent className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-black leading-snug">{lecture.title}</h3>
                    <p className="text-sm font-bold text-primary">{lecture.subject}</p>
                    {lecture.description && (
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{lecture.description}</p>
                    )}
                  </div>
                  <span className="shrink-0 text-xs font-bold text-muted-foreground">
                    {formatArabicDate(lecture.createdAt)}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 border-t border-border/60 pt-3">
                  {lecture.videoUrl && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="gap-1.5 rounded-xl font-bold"
                      onClick={() => setViewer({ title: lecture.title, url: lecture.videoUrl!, kind: "video" })}
                    >
                      <Youtube className="h-4 w-4" /> معاينة الفيديو
                    </Button>
                  )}
                  {lecture.pdfUrl && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="gap-1.5 rounded-xl font-bold"
                      onClick={() => setViewer({ title: lecture.title, url: lecture.pdfUrl!, kind: "pdf" })}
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
                        id: lecture.id,
                        title: lecture.title,
                        subject: lecture.subject,
                        description: lecture.description ?? "",
                        videoUrl: lecture.videoUrl ?? "",
                        pdfUrl: lecture.pdfUrl ?? "",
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
                        <AlertDialogTitle>تحذف «{lecture.title}»؟</AlertDialogTitle>
                        <AlertDialogDescription>الحذف نهائي ومش بيرجع.</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="font-bold">إلغاء</AlertDialogCancel>
                        <AlertDialogAction
                          className="bg-destructive font-bold hover:bg-destructive/90"
                          onClick={() => remove.mutate(lecture.id)}
                        >
                          احذفها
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
