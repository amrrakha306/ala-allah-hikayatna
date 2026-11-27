"use client";

// ═══════════════════════════════════════════════════════
// إدارة الامتحانات: قائمة + نشر + حذف
// ═══════════════════════════════════════════════════════

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, FileQuestion, Pencil, Trash2, Clock, Users, ListChecks, Eye, EyeOff, Loader2 } from "lucide-react";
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
import { useRouter } from "@/components/app/router";
import { PublishedBadge } from "@/components/app/shared/question-meta";
import { questionsCount } from "@/components/app/shared/format";

interface AdminExamRow {
  id: string;
  title: string;
  subject: string;
  description?: string | null;
  durationMin: number;
  maxAttempts: number;
  published: boolean;
  createdAt: string;
  questionCount: number;
  attemptCount: number;
}

async function fetchExams(): Promise<AdminExamRow[]> {
  const res = await fetch("/api/admin/exams");
  if (!res.ok) throw new Error("فشل تحميل الامتحانات");
  const data = await res.json();
  return data.exams;
}

export function AdminExamsView() {
  const { navigate } = useRouter();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: exams, isLoading } = useQuery({ queryKey: ["admin-exams"], queryFn: fetchExams });

  const togglePublish = useMutation({
    mutationFn: async (exam: AdminExamRow) => {
      const res = await fetch(`/api/admin/exams/${exam.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: !exam.published }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "حصل خطأ");
      return data;
    },
    onSuccess: (_data, exam) => {
      queryClient.invalidateQueries({ queryKey: ["admin-exams"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      toast({
        title: exam.published ? "اتحول لمسودة — مش هيظهر للطلبة" : "تم النشر — الطلبة شايفينه دلوقتي 🎉",
      });
    },
    onError: (err) => toast({ title: err.message, variant: "destructive" }),
  });

  const deleteExam = useMutation({
    mutationFn: async (examId: string) => {
      const res = await fetch(`/api/admin/exams/${examId}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "حصل خطأ");
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-exams"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      toast({ title: "امتحان اتمسح 🗑️" });
    },
    onError: (err) => toast({ title: err.message, variant: "destructive" }),
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-black">إدارة الامتحانات</h2>
          <p className="text-sm text-muted-foreground">كل الامتحانات — المنشور والمسودات</p>
        </div>
        <Button onClick={() => navigate("/admin/exams/new")} className="gap-2 rounded-xl font-extrabold shadow-md">
          <Plus className="h-4 w-4" /> امتحان جديد
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      ) : !exams || exams.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <FileQuestion className="h-12 w-12 text-muted-foreground/50" />
            <p className="font-bold text-muted-foreground">لسه مفيش امتحانات — ابدأ بواحد جديد!</p>
            <Button onClick={() => navigate("/admin/exams/new")} className="gap-2 rounded-xl font-bold">
              <Plus className="h-4 w-4" /> أول امتحان
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {exams.map((exam) => (
            <Card key={exam.id} className="border-border/70 shadow-sm transition-shadow hover:shadow-md">
              <CardContent className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-base font-black">{exam.title}</h3>
                      <PublishedBadge published={exam.published} />
                    </div>
                    <p className="mt-0.5 text-sm font-bold text-primary">{exam.subject}</p>
                    {exam.description && (
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{exam.description}</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5 font-semibold">
                    <Clock className="h-4 w-4" /> {exam.durationMin} دقيقة
                  </span>
                  <span className="flex items-center gap-1.5 font-semibold">
                    <ListChecks className="h-4 w-4" /> {questionsCount(exam.questionCount)}
                  </span>
                  <span className="flex items-center gap-1.5 font-semibold">
                    <Users className="h-4 w-4" /> {exam.attemptCount} محاولة
                  </span>
                  <span className="font-semibold">مسموح بـ {exam.maxAttempts} محاولة/طالب</span>
                </div>

                <div className="flex flex-wrap gap-2 border-t border-border/60 pt-3">
                  <Button
                    onClick={() => navigate(`/admin/exams/${exam.id}`)}
                    variant="secondary"
                    className="gap-1.5 rounded-xl font-bold"
                  >
                    <Pencil className="h-4 w-4" /> تعديل والأسئلة
                  </Button>
                  <Button
                    onClick={() => togglePublish.mutate(exam)}
                    variant="secondary"
                    disabled={togglePublish.isPending}
                    className="gap-1.5 rounded-xl font-bold"
                  >
                    {togglePublish.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : exam.published ? (
                      <>
                        <EyeOff className="h-4 w-4" /> تحويل لمسودة
                      </>
                    ) : (
                      <>
                        <Eye className="h-4 w-4" /> نشر
                      </>
                    )}
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" className="gap-1.5 rounded-xl font-bold" disabled={exam.attemptCount > 0}>
                        <Trash2 className="h-4 w-4" /> حذف
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>متأكد من حذف «{exam.title}»؟</AlertDialogTitle>
                        <AlertDialogDescription>
                          الحذف نهائي ومش بيرجع. كل أسئلة الامتحان هتتمسح كمان.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="font-bold">إلغاء</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => deleteExam.mutate(exam.id)}
                          className="bg-destructive font-bold hover:bg-destructive/90"
                        >
                          احذفه
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                  {exam.attemptCount > 0 && (
                    <span className="self-center text-xs text-muted-foreground">
                      الحذف متاح للامتحانات بدون محاولات فقط (حفاظًا على نتايج الطلبة)
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
