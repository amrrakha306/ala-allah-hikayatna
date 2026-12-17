"use client";

// ═══════════════════════════════════════════════════════
// محرر الامتحان: بيانات الامتحان + إدارة الأسئلة
// (إنشاء / تعديل / حذف / ترتيب الأسئلة — ٣ أنواع أسئلة)
// ═══════════════════════════════════════════════════════

import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  Check,
  ChevronUp,
  ChevronDown,
  Clock,
  Loader2,
  Pencil,
  Plus,
  Save,
  Trash2,
  ListChecks,
  Users,
  AlertTriangle,
  ImageIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { QuestionTypeBadge, QUESTION_TYPE_LABELS, QUESTION_TYPE_ICONS } from "@/components/app/shared/question-meta";
import type { QuestionTypeClient } from "@/lib/types";

// ─── أنواع البيانات ──────────────────────────────────────

interface ExamData {
  id: string;
  title: string;
  subject: string;
  description?: string | null;
  durationMin: number;
  maxAttempts: number;
  published: boolean;
  scope: string;
  questions: QuestionData[];
}

interface QuestionData {
  id: string;
  order: number;
  type: string;
  text: string;
  imageUrl?: string | null;
  options: string;
  correctAnswer: string;
  explanation?: string | null;
  points: number;
}

interface QuestionDraft {
  id?: string;
  type: QuestionTypeClient;
  text: string;
  imageUrl: string;
  options: string[];
  correctOptionIndex: number;
  correctText: string;
  explanation: string;
  points: number;
}

const emptyDraft = (): QuestionDraft => ({
  type: "MCQ",
  text: "",
  imageUrl: "",
  options: ["", "", "", ""],
  correctOptionIndex: 0,
  correctText: "",
  explanation: "",
  points: 1,
});

function draftFromQuestion(q: QuestionData): QuestionDraft {
  return {
    id: q.id,
    type: q.type as QuestionTypeClient,
    text: q.text,
    imageUrl: q.imageUrl ?? "",
    options: q.type === "MCQ" ? JSON.parse(q.options || "[]") : [],
    correctOptionIndex: Number(q.correctAnswer) || 0,
    correctText: q.type === "SHORT_ANSWER" ? q.correctAnswer : "",
    explanation: q.explanation ?? "",
    points: q.points,
  };
}

// ─── جلب البيانات ────────────────────────────────────────

async function fetchExam(examId: string): Promise<ExamData> {
  const res = await fetch(`/api/admin/exams/${examId}`);
  if (!res.ok) throw new Error("فشل تحميل الامتحان");
  const data = await res.json();
  return data.exam;
}

// ═══════════════════════════════════════════════════════
// الصفحة الرئيسية للمحرر
// ═══════════════════════════════════════════════════════

export function AdminExamEditor({ examId }: { examId?: string }) {
  const { navigate, back } = useRouter();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isNew = !examId;

  // نموذج بيانات الامتحان
  const [form, setForm] = useState({
    title: "",
    subject: "",
    description: "",
    durationMin: 30,
    maxAttempts: 1,
    published: false,
    scope: "LECTURE",
  });

  const { data: exam, isLoading } = useQuery({
    queryKey: ["admin-exam", examId],
    queryFn: () => fetchExam(examId!),
    enabled: !!examId,
  });

  // مزامنة نموذج الامتحان مع بيانات السيرفر (نمط ضبط الحالة أثناء العرض)
  const [syncedExamId, setSyncedExamId] = useState<string | null>(null);
  if (exam && exam.id !== syncedExamId) {
    setSyncedExamId(exam.id);
    setForm({
      title: exam.title,
      subject: exam.subject,
      description: exam.description ?? "",
      durationMin: exam.durationMin,
      maxAttempts: exam.maxAttempts,
      published: exam.published,
      scope: exam.scope === "SECTION" ? "SECTION" : "LECTURE",
    });
  }

  // ─── حفظ بيانات الامتحان ───
  const saveExam = useMutation({
    mutationFn: async () => {
      const payload = { ...form, description: form.description.trim() || null };
      const res = isNew
        ? await fetch("/api/admin/exams", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch(`/api/admin/exams/${examId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "حصل خطأ في الحفظ");
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["admin-exams"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      if (isNew) {
        toast({ title: "الامتحان اتعمل — ضيف الأسئلة بقى 📝" });
        navigate(`/admin/exams/${data.exam.id}`, { replace: true });
      } else {
        queryClient.invalidateQueries({ queryKey: ["admin-exam", examId] });
        toast({ title: "التعديلات اتحفظت ✅" });
      }
    },
    onError: (err) => toast({ title: err.message, variant: "destructive" }),
  });

  // ─── إدارة الأسئلة ───
  const [editing, setEditing] = useState<QuestionDraft | null>(null);

  const invalidateExam = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-exam", examId] });
    queryClient.invalidateQueries({ queryKey: ["admin-exams"] });
  };

  const saveQuestion = useMutation({
    mutationFn: async (draft: QuestionDraft) => {
      const payload: Record<string, unknown> = {
        type: draft.type,
        text: draft.text,
        imageUrl: draft.imageUrl.trim() || null,
        explanation: draft.explanation.trim() || null,
        points: Number(draft.points),
        correctAnswer: draft.type === "SHORT_ANSWER" ? draft.correctText.trim() : String(draft.correctOptionIndex),
        options: draft.type === "MCQ" ? draft.options.map((o) => o.trim()) : [],
      };
      const res = draft.id
        ? await fetch(`/api/admin/questions/${draft.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch(`/api/admin/exams/${examId}/questions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "حصل خطأ في حفظ السؤال");
      return data;
    },
    onSuccess: () => {
      invalidateExam();
      setEditing(null);
      toast({ title: "السؤال اتحفظ ✅" });
    },
    onError: (err) => toast({ title: err.message, variant: "destructive" }),
  });

  const deleteQuestion = useMutation({
    mutationFn: async (questionId: string) => {
      const res = await fetch(`/api/admin/questions/${questionId}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "حصل خطأ");
      return data;
    },
    onSuccess: () => {
      invalidateExam();
      toast({ title: "السؤال اتمسح" });
    },
    onError: (err) => toast({ title: err.message, variant: "destructive" }),
  });

  const reorder = useMutation({
    mutationFn: async (newOrder: string[]) => {
      const res = await fetch(`/api/admin/exams/${examId}/questions/reorder`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order: newOrder }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "حصل خطأ");
      return data;
    },
    onSuccess: invalidateExam,
    onError: (err) => toast({ title: err.message, variant: "destructive" }),
  });

  function moveQuestion(index: number, direction: -1 | 1) {
    if (!exam) return;
    const ids = exam.questions.map((q) => q.id);
    const target = index + direction;
    if (target < 0 || target >= ids.length) return;
    [ids[index], ids[target]] = [ids[target], ids[index]];
    reorder.mutate(ids);
  }

  const totalPoints = useMemo(
    () => (exam?.questions ?? []).reduce((sum, q) => sum + q.points, 0),
    [exam]
  );

  // ─── الشاشة ───
  if (!isNew && isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64 rounded-xl" />
        <Skeleton className="h-80 rounded-2xl" />
        <Skeleton className="h-60 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* شريط علوي */}
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" onClick={() => navigate("/admin/exams")} aria-label="رجوع">
          <ArrowRight className="h-5 w-5" />
        </Button>
        <h2 className="text-lg font-black md:text-xl">
          {isNew ? "امتحان جديد" : "تعديل الامتحان"}
        </h2>
      </div>

      {/* بيانات الامتحان */}
      <Card className="border-border/70">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-black">بيانات الامتحان</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="exam-title" className="font-bold">عنوان الامتحان *</Label>
              <Input
                id="exam-title"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="مثال: امتحان محاضرة الأولى — تغذية المجتمع"
                className="h-11 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="exam-subject" className="font-bold">المادة *</Label>
              <Input
                id="exam-subject"
                value={form.subject}
                onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                placeholder="مثال: تغذية المجتمع"
                className="h-11 rounded-xl"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="exam-desc" className="font-bold">وصف مختصر (اختياري)</Label>
            <Textarea
              id="exam-desc"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="وصف يساعد الطلبة يعرفوا الامتحان عن إيه…"
              className="min-h-20 rounded-xl"
            />
          </div>

          {/* نوع الامتحان: محاضرة أو سكشن */}
          <div className="space-y-2">
            <Label className="font-bold">نوع الامتحان *</Label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { key: "LECTURE", label: "امتحان محاضرة" },
                { key: "SECTION", label: "امتحان سكشن" },
              ].map((option) => {
                const isActive = form.scope === option.key;
                return (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, scope: option.key }))}
                    aria-pressed={isActive}
                    className={`rounded-xl border px-3 py-2.5 text-sm font-bold transition-colors ${
                      isActive
                        ? "border-primary bg-primary text-primary-foreground shadow-sm"
                        : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="exam-duration" className="flex items-center gap-1.5 font-bold">
                <Clock className="h-4 w-4" /> المدة بالدقايق *
              </Label>
              <Input
                id="exam-duration"
                type="number"
                min={1}
                max={600}
                value={form.durationMin}
                onChange={(e) => setForm((f) => ({ ...f, durationMin: Number(e.target.value) }))}
                className="h-11 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="exam-attempts" className="flex items-center gap-1.5 font-bold">
                <Users className="h-4 w-4" /> عدد المحاولات المسموحة *
              </Label>
              <Input
                id="exam-attempts"
                type="number"
                min={1}
                max={20}
                value={form.maxAttempts}
                onChange={(e) => setForm((f) => ({ ...f, maxAttempts: Number(e.target.value) }))}
                className="h-11 rounded-xl"
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/40 p-3.5">
            <div>
              <p className="font-bold">نشر الامتحان للطلبة</p>
              <p className="text-xs text-muted-foreground">
                المسودة مش بتظهر للطلبة — فعّل الخيار لما تخلص الأسئلة
              </p>
            </div>
            <Switch
              checked={form.published}
              onCheckedChange={(v) => setForm((f) => ({ ...f, published: v }))}
              aria-label="نشر الامتحان"
            />
          </div>

          <Button
            onClick={() => saveExam.mutate()}
            disabled={saveExam.isPending}
            className="h-11 w-full gap-2 rounded-xl font-extrabold shadow-md sm:w-auto sm:px-8"
          >
            {saveExam.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <Save className="h-4 w-4" /> {isNew ? "اعمل الامتحان" : "احفظ التعديلات"}
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* الأسئلة — بعد إنشاء الامتحان */}
      {!isNew && (
        <Card className="border-border/70">
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-black">
              <ListChecks className="h-5 w-5 text-primary" /> الأسئلة
              <span className="rounded-lg bg-primary/12 px-2 py-0.5 text-sm font-black text-primary">
                {exam?.questions.length ?? 0}
              </span>
              {totalPoints > 0 && (
                <span className="text-sm font-bold text-muted-foreground">({totalPoints} درجة إجمالًا)</span>
              )}
            </CardTitle>
            <Button onClick={() => setEditing(emptyDraft())} className="gap-1.5 rounded-xl font-extrabold">
              <Plus className="h-4 w-4" /> أضف سؤال
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {exam?.published && exam.questions.length === 0 && (
              <div className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm font-bold text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                الامتحان منشور من غير أسئلة! الطلبة مش هيلاقوا حاجة يحلوها.
              </div>
            )}

            {exam?.questions.length === 0 ? (
              <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-border/70 py-10 text-center">
                <ListChecks className="h-10 w-10 text-muted-foreground/40" />
                <p className="font-bold text-muted-foreground">لسه مفيش أسئلة — اضيف أول سؤال!</p>
                <Button onClick={() => setEditing(emptyDraft())} variant="secondary" className="gap-1.5 rounded-xl font-bold">
                  <Plus className="h-4 w-4" /> أضف سؤال
                </Button>
              </div>
            ) : (
              exam?.questions.map((q, index) => {
                const options = q.type === "MCQ" ? (JSON.parse(q.options || "[]") as string[]) : [];
                return (
                  <div key={q.id} className="rounded-2xl border border-border/70 bg-card p-4">
                    <div className="flex items-start gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/12 font-black text-primary">
                        {index + 1}
                      </span>
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <QuestionTypeBadge type={q.type as QuestionTypeClient} />
                          <span className="rounded-lg bg-muted px-2 py-0.5 text-xs font-black text-muted-foreground">
                            {q.points} درجة
                          </span>
                          {q.imageUrl && (
                            <span className="flex items-center gap-1 rounded-lg bg-muted px-2 py-0.5 text-xs font-bold text-muted-foreground">
                              <ImageIcon className="h-3 w-3" /> صورة
                            </span>
                          )}
                        </div>
                        <p className="break-words font-bold leading-relaxed">{q.text}</p>

                        {/* معاينة الاختيارات والإجابة */}
                        {q.type === "MCQ" && (
                          <ul className="space-y-1 text-sm">
                            {options.map((opt, i) => (
                              <li
                                key={i}
                                className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 ${
                                  String(i) === q.correctAnswer
                                    ? "bg-emerald-500/10 font-bold text-emerald-700 dark:text-emerald-400"
                                    : "text-muted-foreground"
                                }`}
                              >
                                <span className="flex h-5 w-5 items-center justify-center rounded-md bg-muted text-[11px] font-black">
                                  {["أ", "ب", "ج", "د", "هـ", "و"][i] ?? i + 1}
                                </span>
                                <span className="min-w-0 flex-1 break-words">{opt}</span>
                                {String(i) === q.correctAnswer && <Check className="h-4 w-4 shrink-0" />}
                              </li>
                            ))}
                          </ul>
                        )}
                        {q.type === "TRUE_FALSE" && (
                          <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                            الإجابة الصحيحة: {q.correctAnswer === "0" ? "صح ✔" : "غلط ✘"}
                          </p>
                        )}
                        {q.type === "SHORT_ANSWER" && (
                          <p className="break-words text-sm">
                            <span className="font-bold text-muted-foreground">الإجابة النموذجية: </span>
                            <span className="font-bold text-emerald-700 dark:text-emerald-400">{q.correctAnswer}</span>
                          </p>
                        )}
                        {q.explanation && (
                          <p className="break-words rounded-lg bg-muted/70 p-2.5 text-sm text-muted-foreground">
                            💡 {q.explanation}
                          </p>
                        )}
                      </div>

                      {/* أزرار الإجراءات */}
                      <div className="flex shrink-0 flex-col gap-1">
                        <div className="flex gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 rounded-lg"
                            onClick={() => moveQuestion(index, -1)}
                            disabled={index === 0 || reorder.isPending}
                            aria-label="تحريك لأعلى"
                          >
                            <ChevronUp className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 rounded-lg"
                            onClick={() => moveQuestion(index, 1)}
                            disabled={index === (exam?.questions.length ?? 0) - 1 || reorder.isPending}
                            aria-label="تحريك لأسفل"
                          >
                            <ChevronDown className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 rounded-lg text-primary"
                            onClick={() => setEditing(draftFromQuestion(q))}
                            aria-label="تعديل السؤال"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                size="icon"
                                variant="ghost"
                                className="h-8 w-8 rounded-lg text-destructive"
                                aria-label="حذف السؤال"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>تحذف السؤال رقم {index + 1}؟</AlertDialogTitle>
                                <AlertDialogDescription>الحذف نهائي ومش بيرجع.</AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel className="font-bold">إلغاء</AlertDialogCancel>
                                <AlertDialogAction
                                  className="bg-destructive font-bold hover:bg-destructive/90"
                                  onClick={() => deleteQuestion.mutate(q.id)}
                                >
                                  احذفه
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      )}

      {/* حوار إضافة/تعديل سؤال — المفتاح بيعيد التهيئة عند تغيير السؤال */}
      {editing && (
        <QuestionDialog
          key={editing.id ?? "new"}
          draft={editing}
          onClose={() => setEditing(null)}
          onSave={(d) => saveQuestion.mutate(d)}
          saving={saveQuestion.isPending}
        />
      )}

      {/* زر رجوع للموبايل */}
      <div className="flex justify-start md:hidden">
        <Button variant="outline" onClick={back} className="gap-2 rounded-xl font-bold">
          <ArrowRight className="h-4 w-4" /> رجوع
        </Button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// حوار السؤال (إضافة / تعديل)
// ═══════════════════════════════════════════════════════

const OPTION_LETTERS = ["أ", "ب", "ج", "د", "هـ", "و"];

function QuestionDialog({
  draft,
  onClose,
  onSave,
  saving,
}: {
  draft: QuestionDraft;
  onClose: () => void;
  onSave: (draft: QuestionDraft) => void;
  saving: boolean;
}) {
  const [local, setLocal] = useState<QuestionDraft>(draft);

  const set = (patch: Partial<QuestionDraft>) => setLocal((d) => (d ? { ...d, ...patch } : d));

  function validate(): string | null {
    if (local.text.trim().length < 3) return "اكتب نص السؤال";
    if (local.type === "MCQ") {
      if (local.options.some((o) => !o.trim())) return "املأ كل الاختيارات";
      if (local.options.length < 2) return "لازم اختيارين على الأقل";
    }
    if (local.type === "SHORT_ANSWER" && !local.correctText.trim()) return "اكتب الإجابة النموذجية";
    if (local.points < 0.5) return "أقل درجة 0.5";
    return null;
  }

  function handleSave() {
    const error = validate();
    if (error) return;
    onSave(local);
  }

  const typeButtons: { type: QuestionTypeClient; label: string }[] = [
    { type: "MCQ", label: QUESTION_TYPE_LABELS.MCQ },
    { type: "TRUE_FALSE", label: QUESTION_TYPE_LABELS.TRUE_FALSE },
    { type: "SHORT_ANSWER", label: QUESTION_TYPE_LABELS.SHORT_ANSWER },
  ];

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[88vh] max-w-2xl overflow-y-auto rounded-2xl p-5" dir="rtl">
        <DialogHeader className="space-y-1 text-start">
          <DialogTitle className="text-lg font-black">
            {local.id ? "تعديل السؤال" : "سؤال جديد"}
          </DialogTitle>
          <DialogDescription>
            اكتب السؤال وحدد الإجابة الصحيحة والدرجة — الشرح اختياري
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* نوع السؤال */}
          <div className="grid grid-cols-3 gap-2">
            {typeButtons.map((btn) => {
              const Icon = QUESTION_TYPE_ICONS[btn.type];
              const isActive = local.type === btn.type;
              return (
                <button
                  key={btn.type}
                  type="button"
                  onClick={() => set({ type: btn.type, correctOptionIndex: 0 })}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border-2 p-3 text-xs font-extrabold transition-all sm:flex-row sm:justify-center sm:text-sm ${
                    isActive
                      ? "border-primary bg-primary/10 text-primary shadow-sm"
                      : "border-border/70 bg-card text-muted-foreground hover:border-primary/40"
                  }`}
                  aria-pressed={isActive}
                >
                  <Icon className="h-5 w-5" />
                  {btn.label}
                </button>
              );
            })}
          </div>

          {/* نص السؤال */}
          <div className="space-y-2">
            <Label className="font-bold">نص السؤال *</Label>
            <Textarea
              value={local.text}
              onChange={(e) => set({ text: e.target.value })}
              placeholder="اكتب السؤال هنا…"
              className="min-h-24 rounded-xl text-base"
              autoFocus
            />
          </div>

          {/* رابط صورة (اختياري) */}
          <div className="space-y-2">
            <Label className="flex items-center gap-1.5 font-bold">
              <ImageIcon className="h-4 w-4" /> رابط صورة للسؤال (اختياري)
            </Label>
            <Input
              dir="ltr"
              value={local.imageUrl}
              onChange={(e) => set({ imageUrl: e.target.value })}
              placeholder="https://example.com/image.jpg"
              className="h-11 rounded-xl text-start"
            />
          </div>

          <Separator />

          {/* الإجابات حسب النوع */}
          {local.type === "MCQ" && (
            <div className="space-y-2.5">
              <Label className="font-bold">الاختيارات — اضغط على الدايرة لتحديد الإجابة الصحيحة *</Label>
              {local.options.map((opt, i) => (
                <div key={i} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => set({ correctOptionIndex: i })}
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                      local.correctOptionIndex === i
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-muted-foreground/40 hover:border-emerald-500"
                    }`}
                    aria-label={`تحديد الاختيار ${OPTION_LETTERS[i]} كإجابة صحيحة`}
                    aria-pressed={local.correctOptionIndex === i}
                  >
                    {local.correctOptionIndex === i && <Check className="h-3.5 w-3.5" />}
                  </button>
                  <span className="w-7 shrink-0 text-center text-sm font-black text-muted-foreground">
                    {OPTION_LETTERS[i]}
                  </span>
                  <Input
                    value={opt}
                    onChange={(e) => {
                      const options = [...local.options];
                      options[i] = e.target.value;
                      set({ options });
                    }}
                    placeholder={`الاختيار ${OPTION_LETTERS[i]}`}
                    className="h-11 rounded-xl"
                  />
                  {local.options.length > 2 && (
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="h-9 w-9 shrink-0 rounded-lg text-destructive"
                      onClick={() => {
                        const options = local.options.filter((_, idx) => idx !== i);
                        set({ options, correctOptionIndex: Math.min(local.correctOptionIndex, options.length - 1) });
                      }}
                      aria-label="حذف الاختيار"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
              {local.options.length < 6 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => set({ options: [...local.options, ""] })}
                  className="gap-1.5 rounded-xl font-bold"
                >
                  <Plus className="h-4 w-4" /> إضافة اختيار
                </Button>
              )}
            </div>
          )}

          {local.type === "TRUE_FALSE" && (
            <div className="space-y-2">
              <Label className="font-bold">الإجابة الصحيحة *</Label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => set({ correctOptionIndex: 0 })}
                  className={`rounded-xl border-2 py-4 text-lg font-black transition-all ${
                    local.correctOptionIndex === 0
                      ? "border-emerald-600 bg-emerald-600/10 text-emerald-700 shadow-sm dark:text-emerald-400"
                      : "border-border/70 text-muted-foreground hover:border-emerald-500/50"
                  }`}
                  aria-pressed={local.correctOptionIndex === 0}
                >
                  صح ✔
                </button>
                <button
                  type="button"
                  onClick={() => set({ correctOptionIndex: 1 })}
                  className={`rounded-xl border-2 py-4 text-lg font-black transition-all ${
                    local.correctOptionIndex === 1
                      ? "border-emerald-600 bg-emerald-600/10 text-emerald-700 shadow-sm dark:text-emerald-400"
                      : "border-border/70 text-muted-foreground hover:border-emerald-500/50"
                  }`}
                  aria-pressed={local.correctOptionIndex === 1}
                >
                  غلط ✘
                </button>
              </div>
            </div>
          )}

          {local.type === "SHORT_ANSWER" && (
            <div className="space-y-2">
              <Label className="font-bold">الإجابة النموذجية *</Label>
              <Input
                value={local.correctText}
                onChange={(e) => set({ correctText: e.target.value })}
                placeholder="مثال: فيتامين ج"
                className="h-11 rounded-xl"
              />
              <p className="text-xs leading-relaxed text-muted-foreground">
                💡 التصحيح بيتم بمطابقة النص (مع تجاهل التشكيل والمسافات). لو فيه أكتر من إجابة مقبولة افصلهم
                بعلامة <code className="rounded bg-muted px-1 font-bold">|</code> مثلًا:{" "}
                <span className="font-bold">فيتامين ج|vitamin c</span>
              </p>
            </div>
          )}

          <Separator />

          {/* الشرح والدرجة */}
          <div className="space-y-2">
            <Label className="font-bold">شرح الإجابة (اختياري — بيظهر للطالب بعد التسليم)</Label>
            <Textarea
              value={local.explanation}
              onChange={(e) => set({ explanation: e.target.value })}
              placeholder="اشرح ليه دي الإجابة الصحيحة…"
              className="min-h-16 rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label className="font-bold">درجة السؤال *</Label>
            <Input
              type="number"
              min={0.5}
              max={100}
              step={0.5}
              value={local.points}
              onChange={(e) => set({ points: Number(e.target.value) })}
              className="h-11 w-32 rounded-xl"
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={onClose} className="rounded-xl font-bold">
            إلغاء
          </Button>
          <Button type="button" onClick={handleSave} disabled={saving} className="gap-2 rounded-xl font-extrabold">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {local.id ? "احفظ التعديل" : "ضيف السؤال"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
