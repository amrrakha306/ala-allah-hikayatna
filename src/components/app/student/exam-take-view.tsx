"use client";

// ═══════════════════════════════════════════════════════
// شاشة أداء الامتحان (ملء الشاشة):
// سؤال واحد في كل شاشة + مؤقت + شريط تقدم + مراجعة قبل التسليم
// + تسليم تلقائي عند انتهاء الوقت + منع الدخول بعد استنفاد المحاولات
// ═══════════════════════════════════════════════════════

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowLeft,
  Clock,
  X,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  Send,
  ListChecks,
  FileQuestion,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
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
import { useQueryClient } from "@tanstack/react-query";
import { QuestionTypeBadge } from "@/components/app/shared/question-meta";
import type { QuestionTypeClient, SafeQuestion } from "@/lib/types";

const OPTION_LETTERS = ["أ", "ب", "ج", "د", "هـ", "و"];

interface StartResponse {
  attempt: {
    id: string;
    expiresAt: string;
    remainingSeconds: number;
  };
  questions: SafeQuestion[];
  savedAnswers: { questionId: string; value: string | null }[];
}

function formatTime(totalSec: number): string {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function ExamTakeView({ examId }: { examId: string }) {
  const { navigate } = useRouter();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [phase, setPhase] = useState<"starting" | "active" | "submitting" | "error">("starting");
  const [errorMsg, setErrorMsg] = useState("");
  const [examTitle, setExamTitle] = useState("");
  const [attemptId, setAttemptId] = useState("");
  const [questions, setQuestions] = useState<SafeQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [current, setCurrent] = useState(0);
  const [reviewMode, setReviewMode] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");

  const endTimeRef = useRef<number>(0);
  const submittedRef = useRef(false);
  const textTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveStateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ─── بدء/استكمال المحاولة ────────────────────────────
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/attempts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ examId }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "مش قادر يبدأ الامتحان");
        if (cancelled) return;

        setAttemptId(data.attempt.id);
        setQuestions(data.questions);
        setExamTitle(data.examTitle ?? "");
        const saved: Record<string, string> = {};
        (data.savedAnswers ?? []).forEach((a: { questionId: string; value: string | null }) => {
          if (a.value !== null && a.value !== undefined) saved[a.questionId] = a.value;
        });
        setAnswers(saved);
        endTimeRef.current = Date.now() + data.attempt.remainingSeconds * 1000;
        setRemaining(Math.max(0, Math.floor((endTimeRef.current - Date.now()) / 1000)));
        setPhase("active");
      } catch (err) {
        if (!cancelled) {
          setErrorMsg(err instanceof Error ? err.message : "حصل خطأ");
          setPhase("error");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [examId]);

  // ─── المؤقت ──────────────────────────────────────────
  useEffect(() => {
    if (phase !== "active") return;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000));
      setRemaining(left);
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);

  // ─── حفظ إجابة ───────────────────────────────────────
  const persistAnswer = useCallback(
    async (questionId: string, value: string | null) => {
      setSaveState("saving");
      try {
        const res = await fetch(`/api/attempts/${attemptId}/answers`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ questionId, value }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          // الامتحان اتقفل (خلص الوقت مثلًا) — سلّم تلقائيًا
          if (data.expired || data.submitted) {
            throw new Error(data.error ?? "اتقفلت المحاولة");
          }
          throw new Error("مش متسجلة");
        }
        setSaveState("saved");
        if (saveStateTimerRef.current) clearTimeout(saveStateTimerRef.current);
        saveStateTimerRef.current = setTimeout(() => setSaveState("idle"), 1800);
      } catch (err) {
        setSaveState("idle");
        if (!submittedRef.current) {
          toast({
            title: err instanceof Error && err.message.includes("اتقفلت") ? err.message : "الإجابة مش متسجلة — راجع النت",
            variant: "destructive",
          });
        }
      }
    },
    [attemptId, toast]
  );

  const selectChoice = useCallback(
    (question: SafeQuestion, index: number) => {
      setAnswers((prev) => ({ ...prev, [question.id]: String(index) }));
      persistAnswer(question.id, String(index));
    },
    [persistAnswer]
  );

  const setTextAnswer = useCallback(
    (question: SafeQuestion, value: string) => {
      setAnswers((prev) => ({ ...prev, [question.id]: value }));
      if (textTimerRef.current) clearTimeout(textTimerRef.current);
      textTimerRef.current = setTimeout(() => {
        persistAnswer(question.id, value.trim() ? value : null);
      }, 800);
    },
    [persistAnswer]
  );

  // ─── التسليم ─────────────────────────────────────────
  const finalize = useCallback(
    async (auto: boolean) => {
      if (submittedRef.current || !attemptId) return;
      submittedRef.current = true;
      setPhase("submitting");
      try {
        // فلشة أي إجابة نصية لسه معلقة
        if (textTimerRef.current) {
          clearTimeout(textTimerRef.current);
          const q = questions[current];
          const val = answers[q?.id ?? ""];
          if (q && val?.trim()) {
            await fetch(`/api/attempts/${attemptId}/answers`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ questionId: q.id, value: val }),
            }).catch(() => undefined);
          }
        }
        const res = await fetch(`/api/attempts/${attemptId}/submit`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ auto }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "حصل خطأ في التسليم");

        queryClient.invalidateQueries({ queryKey: ["exams"] });
        queryClient.invalidateQueries({ queryKey: ["exam-details"] });
        queryClient.invalidateQueries({ queryKey: ["my-attempts"] });

        toast({
          title: auto ? "خلص الوقت — الامتحان اتسلم تلقائيًا ⏰" : "تم التسليم! يلا نشوف النتيجة 🎉",
        });
        navigate(`/result/${attemptId}`, { replace: true });
      } catch (err) {
        submittedRef.current = false;
        setPhase("active");
        toast({ title: err instanceof Error ? err.message : "حصل خطأ", variant: "destructive" });
      }
    },
    [attemptId, answers, current, navigate, queryClient, questions, toast]
  );

  // ─── تسليم تلقائي عند انتهاء الوقت ───────────────────
  useEffect(() => {
    if (phase === "active" && remaining === 0) {
      finalize(true);
    }
  }, [phase, remaining, finalize]);

  // ─── تحذير قبل مغادرة الصفحة ─────────────────────────
  useEffect(() => {
    if (phase !== "active") return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [phase]);

  const answeredCount = useMemo(
    () => questions.filter((q) => (answers[q.id] ?? "").trim()).length,
    [questions, answers]
  );

  // ═══ شاشة البدء ═══
  if (phase === "starting") {
    return (
      <div className="relative flex min-h-dvh flex-col items-center justify-center gap-4 overflow-hidden bg-background p-6">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <span className="liquid-blob absolute -top-24 -end-20 h-[320px] w-[320px] bg-[#B4762A]/[0.08] blur-3xl" />
          <span className="liquid-blob liquid-blob-slow absolute -bottom-24 -start-24 h-[300px] w-[300px] bg-[#6B5642]/[0.07] blur-3xl" />
        </div>
        <FileQuestion className="relative h-14 w-14 animate-pulse text-primary" />
        <div className="relative flex items-center gap-2 font-bold text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" /> بنجهّز الامتحان…
        </div>
      </div>
    );
  }

  // ═══ شاشة الخطأ (مثلًا: المحاولات خلصت) ═══
  if (phase === "error") {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background p-6 text-center">
        <AlertTriangle className="h-14 w-14 text-amber-500" />
        <h1 className="text-xl font-black">{errorMsg}</h1>
        <div className="flex gap-2">
          <Button onClick={() => navigate("/exams")} className="rounded-xl font-bold">
            امتحانات تانية
          </Button>
          <Button onClick={() => navigate("/my-results")} variant="secondary" className="rounded-xl font-bold">
            نتايجي
          </Button>
        </div>
      </div>
    );
  }

  // ═══ شاشة التسليم ═══
  if (phase === "submitting") {
    return (
      <div className="relative flex min-h-dvh flex-col items-center justify-center gap-4 overflow-hidden bg-background p-6">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <span className="liquid-blob absolute -top-24 -end-20 h-[320px] w-[320px] bg-[#B4762A]/[0.08] blur-3xl" />
          <span className="liquid-blob liquid-blob-slow absolute -bottom-24 -start-24 h-[300px] w-[300px] bg-[#6B5642]/[0.07] blur-3xl" />
        </div>
        <Loader2 className="relative h-14 w-14 animate-spin text-primary" />
        <p className="relative text-lg font-black">بنصحح إجاباتك… ثواني!</p>
      </div>
    );
  }

  // ═══ الامتحان الشغال ═══
  const q = questions[current];
  const progress = questions.length ? ((current + 1) / questions.length) * 100 : 0;
  const isLast = current === questions.length - 1;
  const timeCritical = remaining !== null && remaining <= 60;
  const timeWarning = remaining !== null && remaining > 60 && remaining <= 300;

  return (
    <div className="flex min-h-dvh flex-col bg-background" dir="rtl">
      {/* الهيدر */}
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-2 px-4 py-3">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-xl" aria-label="خروج من الامتحان">
                <X className="h-5 w-5" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>عايز تخرج من الامتحان؟</AlertDialogTitle>
                <AlertDialogDescription>
                  محاولتك الجارية مش هتتسلم — هتقدر ترجع تكملها من نفس مكانها قبل ما الوقت يخلص.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="font-bold">كمّل الامتحان</AlertDialogCancel>
                <AlertDialogAction onClick={() => navigate(`/exam/${examId}`)} className="font-bold">
                  اخرج مؤقتًا
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <div className="min-w-0 flex-1 text-center">
            <p className="truncate text-sm font-black">{examTitle || "امتحان"}</p>
            <p className="text-xs text-muted-foreground">
              سؤال {current + 1} من {questions.length}
            </p>
          </div>

          <div
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-black tabular-nums ${
              timeCritical
                ? "animate-pulse bg-destructive/10 text-destructive"
                : timeWarning
                  ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                  : "bg-primary/10 text-primary"
            }`}
            aria-live="polite"
          >
            <Clock className="h-4 w-4" />
            {formatTime(remaining ?? 0)}
          </div>
        </div>
        <Progress value={progress} className="h-1.5 rounded-none" />
      </header>

      {/* المحتوى */}
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 pb-40" style={{ perspective: 1500 }}>
        <AnimatePresence mode="wait">
          {reviewMode ? (
            <motion.div
              key="review"
              initial={{ opacity: 0, x: -44, z: -90, rotateY: -14, scale: 0.97 }}
              animate={{ opacity: 1, x: 0, z: 0, rotateY: 0, scale: 1 }}
              exit={{ opacity: 0, x: 36, z: -70, rotateY: 12, scale: 0.97 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformStyle: "preserve-3d" }}
            >
              <Card className="liquid-card-soft relative border-0 shadow-md">
                <CardContent className="space-y-5 p-5 sm:p-6">
                  <div className="text-center">
                    <h2 className="text-xl font-black">مراجعة قبل التسليم</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      اتأكد إنك جاوبت كل الأسئلة — بعد التسليم مفيش رجوع
                    </p>
                  </div>

                  <div className="flex items-center justify-center gap-2 rounded-xl bg-muted/60 p-3 text-sm font-black">
                    <ListChecks className="h-4 w-4 text-primary" />
                    جاوبت {answeredCount} من {questions.length}
                    {answeredCount < questions.length && (
                      <span className="text-amber-600 dark:text-amber-400">({questions.length - answeredCount} فاضي)</span>
                    )}
                  </div>

                  {/* شبكة الأسئلة */}
                  <div className="grid grid-cols-5 gap-2.5 sm:grid-cols-7">
                    {questions.map((question, i) => {
                      const answered = (answers[question.id] ?? "").trim().length > 0;
                      return (
                        <button
                          key={question.id}
                          onClick={() => {
                            setCurrent(i);
                            setReviewMode(false);
                          }}
                          className={`flex h-11 items-center justify-center rounded-xl border-2 text-base font-black transition-all ${
                            i === current
                              ? "border-primary bg-primary text-primary-foreground"
                              : answered
                                ? "border-primary/40 bg-primary/10 text-primary"
                                : "border-border/70 bg-muted/50 text-muted-foreground hover:border-primary/40"
                          }`}
                          aria-label={`سؤال ${i + 1} ${answered ? "متجاوب" : "فاضي"}`}
                        >
                          {i + 1}
                        </button>
                      );
                    })}
                  </div>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button className="btn-liquid h-13 w-full gap-2 rounded-2xl py-3.5 text-lg font-black text-white shadow-lg" size="lg">
                        <Send className="h-5 w-5" /> سلّم الامتحان نهائيًا
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>تسليم نهائي؟</AlertDialogTitle>
                        <AlertDialogDescription>
                          {answeredCount < questions.length
                            ? `لسه فيه ${questions.length - answeredCount} سؤال فاضي — متأكد إنك عايز تسلم؟`
                            : "جاوبت كل الأسئلة. هنصحح إجاباتك وهتشوف نتيجتك على طول."}
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="font-bold">لأ، رجعني للأسئلة</AlertDialogCancel>
                        <AlertDialogAction onClick={() => finalize(false)} className="gap-1.5 font-black">
                          <Send className="h-4 w-4" /> أيوه سلّم
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            q && (
              <motion.div
                key={q.id}
                initial={{ opacity: 0, x: -48, y: 12, z: -110, rotateY: -18, scale: 0.965 }}
                animate={{ opacity: 1, x: 0, y: 0, z: 0, rotateY: 0, scale: 1 }}
                exit={{ opacity: 0, x: 42, z: -80, rotateY: 16, scale: 0.965 }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformStyle: "preserve-3d" }}
              >
                <Card className="liquid-card-soft relative border-0 shadow-md">
                  <CardContent className="space-y-5 p-5 sm:p-6">
                    {/* رأس السؤال */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary font-black text-primary-foreground">
                        {current + 1}
                      </span>
                      <QuestionTypeBadge type={q.type as QuestionTypeClient} />
                      <span className="rounded-lg bg-muted px-2 py-1 text-xs font-black text-muted-foreground">
                        {q.points} درجة
                      </span>
                      <span className="ms-auto text-xs font-bold text-muted-foreground">
                        {saveState === "saving" ? "بيحفظ…" : saveState === "saved" ? "✓ متسجلة" : ""}
                      </span>
                    </div>

                    {/* نص السؤال */}
                    <h2 className="text-lg font-black leading-loose sm:text-xl">{q.text}</h2>

                    {/* صورة السؤال (اختيارية) */}
                    {q.imageUrl && (
                      <img
                        src={q.imageUrl}
                        alt={`صورة السؤال ${current + 1}`}
                        className="max-h-72 w-full rounded-2xl border border-border/70 object-contain"
                        referrerPolicy="no-referrer"
                      />
                    )}

                    {/* الاختيارات */}
                    {(q.type === "MCQ" || q.type === "TRUE_FALSE") && (
                      <div className={`gap-2.5 ${q.type === "TRUE_FALSE" ? "grid grid-cols-2" : "space-y-2.5"}`}>
                        {q.options.map((option, i) => {
                          const selected = answers[q.id] === String(i);
                          return (
                            <button
                              key={i}
                              onClick={() => selectChoice(q, i)}
                              className={`flex w-full items-center gap-3 rounded-2xl border-2 p-3.5 text-start text-base font-bold transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.985] ${
                                q.type === "TRUE_FALSE" ? "justify-center py-5 text-lg" : ""
                              } ${
                                selected
                                  ? "border-primary bg-primary/10 text-primary shadow-[0_4px_0_rgba(180,118,42,0.5),0_16px_24px_-16px_rgba(42,33,27,0.5)]"
                                  : "border-border/70 bg-card shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_3px_0_rgba(139,115,85,0.22),0_12px_20px_-16px_rgba(42,33,27,0.4)] hover:border-primary/40 hover:bg-muted/40 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_3px_0_rgba(0,0,0,0.45)]"
                              }`}
                              aria-pressed={selected}
                            >
                              {q.type === "MCQ" && (
                                <span
                                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-black shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_2px_0_rgba(0,0,0,0.25)] ${
                                    selected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                                  }`}
                                >
                                  {OPTION_LETTERS[i]}
                                </span>
                              )}
                              <span className="min-w-0 flex-1 break-words">{option}</span>
                              {selected && <CheckCircle2 className="h-5 w-5 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* المقالي القصير */}
                    {q.type === "SHORT_ANSWER" && (
                      <div className="space-y-2">
                        <Textarea
                          value={answers[q.id] ?? ""}
                          onChange={(e) => setTextAnswer(q, e.target.value)}
                          placeholder="اكتب إجابتك هنا… (التصحيح بمطابقة النص للإجابة النموذجية)"
                          className="min-h-28 rounded-2xl text-base"
                        />
                        <p className="text-xs text-muted-foreground">
                          💡 اكتب إجابة قصيرة ومباشرة — الإجابة بتتحفظ تلقائيًا
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            )
          )}
        </AnimatePresence>
      </main>

      {/* الفوتر: التنقل */}
      <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-border/70 bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-3xl items-center gap-2.5 p-3 pb-safe">
          <Button
            variant="outline"
            onClick={() => setCurrent((c) => Math.max(0, c - 1))}
            disabled={current === 0}
            className="h-12 flex-1 gap-1.5 rounded-2xl font-black sm:flex-none sm:px-6"
          >
            <ArrowRight className="h-5 w-5" /> السابق
          </Button>

          <Button
            variant="secondary"
            onClick={() => setReviewMode((r) => !r)}
            className="h-12 gap-1.5 rounded-2xl px-4 font-black"
          >
            <ListChecks className="h-5 w-5" />
            <span className="hidden sm:inline">{reviewMode ? "الأسئلة" : "المراجعة"}</span>
            <span className="tabular-nums">
              {answeredCount}/{questions.length}
            </span>
          </Button>

          {isLast && !reviewMode ? (
            <Button
              onClick={() => setReviewMode(true)}
              className="h-12 flex-1 gap-1.5 rounded-2xl font-black shadow-md sm:flex-none sm:px-6"
            >
              مراجعة وتسليم <ArrowLeft className="h-5 w-5" />
            </Button>
          ) : (
            <Button
              onClick={() => setCurrent((c) => Math.min(questions.length - 1, c + 1))}
              disabled={current === questions.length - 1 && !reviewMode}
              className="h-12 flex-1 gap-1.5 rounded-2xl font-black sm:flex-none sm:px-6"
            >
              {reviewMode ? "الأسئلة" : "التالي"} <ArrowLeft className="h-5 w-5" />
            </Button>
          )}
        </div>
      </footer>
    </div>
  );
}
