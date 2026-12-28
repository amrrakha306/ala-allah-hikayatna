"use client";

// ═══════════════════════════════════════════════════════
// صفحة النتيجة: الدرجة فورًا + نسبة مئوية + مراجعة الأسئلة
// (إجابتي × الإجابة الصحيحة × الشرح) + مشاركة واتساب
// ═══════════════════════════════════════════════════════

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Share2,
  Trophy,
  Loader2,
  FileQuestion,
  TimerOff,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { useRouter } from "@/components/app/router";
import { QuestionTypeBadge } from "@/components/app/shared/question-meta";
import { AttemptStatusBadge, formatArabicDate, percentageColor } from "@/components/app/shared/format";
import { scoreFeedback } from "@/lib/grading";
import { CountUp } from "@/components/app/motion";
import { Ring3D, OrbitDots } from "@/components/app/three-d";
import type { QuestionTypeClient } from "@/lib/types";

interface ResultData {
  attempt: {
    id: string;
    examId: string;
    status: "IN_PROGRESS" | "SUBMITTED" | "EXPIRED";
    score: number | null;
    totalPoints: number | null;
    percentage: number | null;
    startedAt: string;
    submittedAt?: string | null;
  };
  exam: { id: string; title: string; subject: string };
  questions: {
    id: string;
    order: number;
    type: string;
    text: string;
    imageUrl?: string | null;
    options: string[];
    points: number;
    correctAnswer: string;
    correctLabel: string | null;
    explanation?: string | null;
    myAnswer: string | null;
    myLabel: string | null;
    isCorrect: boolean;
    awarded: number;
  }[];
}

async function fetchResult(attemptId: string): Promise<ResultData> {
  const res = await fetch(`/api/attempts/${attemptId}`);
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error ?? "فشل تحميل النتيجة");
  }
  return res.json();
}

/** حلقة النسبة الدائرية (مستوحاة من كود الكويز القديم) */
function ScoreRing({ percentage, size = 150 }: { percentage: number; size?: number }) {
  const stroke = 10;
  const radius = (size - stroke) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (percentage / 100) * circumference;
  const color = percentage >= 75 ? "#059669" : percentage >= 50 ? "#d97706" : "#dc2626";

  return (
    <svg width={size} height={size} className="-rotate-90" role="img" aria-label={`النسبة ${percentage}%`}>
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="currentColor" strokeWidth={stroke} className="text-muted/40" />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1.1, ease: "easeOut" }}
      />
    </svg>
  );
}

export function ResultView({ attemptId }: { attemptId: string }) {
  const { navigate } = useRouter();
  const { data, isLoading, error } = useQuery({
    queryKey: ["attempt-result", attemptId],
    queryFn: () => fetchResult(attemptId),
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Skeleton className="h-72 rounded-3xl" />
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-24 rounded-2xl" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <Card className="mx-auto max-w-lg">
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <FileQuestion className="h-12 w-12 text-muted-foreground/50" />
          <p className="font-bold text-muted-foreground">
            {error instanceof Error ? error.message : "النتيجة مش موجودة"}
          </p>
          <Button onClick={() => navigate("/exams")} variant="secondary" className="rounded-xl font-bold">
            رجوع للامتحانات
          </Button>
        </CardContent>
      </Card>
    );
  }

  const { attempt, exam, questions } = data;
  const pct = attempt.percentage ?? 0;
  const feedback = scoreFeedback(pct);
  const correctCount = questions.filter((q) => q.isCorrect).length;

  function shareWhatsApp() {
    const text = `جبت ${pct}% (${attempt.score}/${attempt.totalPoints}) في امتحان «${exam.title}» على منصة على الله حكايتنا 😴📚`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  }

  return (
    <div className="relative mx-auto max-w-3xl space-y-5">
      {/* هالات سائلة خلف المحتوى */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <span className="liquid-blob absolute -top-28 -end-20 h-[320px] w-[320px] bg-[#B4762A]/[0.08] blur-3xl" />
        <span className="liquid-blob liquid-blob-slow absolute -start-24 top-1/3 h-[300px] w-[300px] bg-[#6B5642]/[0.07] blur-3xl" />
      </div>

      {/* breadcrumb */}
      <Breadcrumb>
        <BreadcrumbList className="text-[13px] font-bold">
          <BreadcrumbItem>
            <BreadcrumbLink href="#/" className="text-muted-foreground">الرئيسية</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="#/exams" className="text-muted-foreground">الامتحانات</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="font-black">نتيجة الامتحان</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* بطاقة النتيجة */}
      <motion.div
        initial={{ opacity: 0, y: 30, z: -80, rotateX: 12, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, z: 0, rotateX: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformPerspective: 1100, transformStyle: "preserve-3d" }}
      >
        <Card className="liquid-card-soft border-0 shadow-lg">
          <div className="hero-warm flex flex-col items-center gap-4 rounded-[26px] p-6 text-center sm:p-8">
            <div className="relative flex items-center justify-center">
              <span aria-hidden className="pointer-events-none absolute -inset-8">
                <Ring3D className="absolute inset-0 h-full w-full opacity-40 [animation-duration:16s]" />
                <OrbitDots />
              </span>
              <ScoreRing percentage={pct} />
              <div className="absolute flex flex-col items-center">
                <span dir="ltr" className={`text-3xl font-black tabular-nums ${percentageColor(pct)}`}>
                  <CountUp value={pct} />%
                </span>
                <span className="text-xs font-bold text-muted-foreground">النسبة</span>
              </div>
            </div>

            <div className="space-y-1">
              <h1 className="text-2xl font-black">{feedback.title}</h1>
              <p className="text-lg font-black">
                <span className={percentageColor(pct)}>
                  {attempt.score} من {attempt.totalPoints}
                </span>{" "}
                درجة
              </p>
              <p className="text-sm font-bold text-muted-foreground">
                {correctCount} صح من {questions.length} سؤال
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <AttemptStatusBadge status={attempt.status} />
              {attempt.status === "EXPIRED" && (
                <span className="flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400">
                  <TimerOff className="h-3.5 w-3.5" /> اتسلم تلقائيًا لانتهاء الوقت
                </span>
              )}
            </div>

            <p className="text-xs text-muted-foreground">
              {exam.title} • {formatArabicDate(attempt.submittedAt ?? attempt.startedAt)}
            </p>

            <div className="flex flex-wrap justify-center gap-2 pt-1">
              <Button onClick={shareWhatsApp} variant="secondary" className="gap-2 rounded-xl font-bold">
                <Share2 className="h-4 w-4" /> شارك نتيجتك
              </Button>
              <Button onClick={() => navigate(`/exam/${exam.id}`)} variant="secondary" className="gap-2 rounded-xl font-bold">
                <Trophy className="h-4 w-4" /> صفحة الامتحان
              </Button>
              <Button onClick={() => navigate("/my-results")} className="btn-liquid gap-2 rounded-xl font-bold text-white">
                كل نتايجي <ArrowRight className="h-4 w-4" />
              </Button>
              <Button onClick={() => navigate("/exams")} variant="outline" className="gap-2 rounded-xl font-bold">
                رجوع للامتحانات
              </Button>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* مراجعة الأسئلة */}
      <section className="relative space-y-3" aria-label="مراجعة الأسئلة">
        <h2 className="text-lg font-black">مراجعة الإجابات</h2>
        {questions.map((q, i) => {
          const isChoice = q.type === "MCQ" || q.type === "TRUE_FALSE";
          return (
            <motion.div
              key={q.id}
              initial={{ opacity: 0, y: 22, rotateX: 14, z: -40 }}
              animate={{ opacity: 1, y: 0, rotateX: 0, z: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1], delay: Math.min(i * 0.06, 0.4) }}
              style={{ transformPerspective: 900 }}
            >
              <Card className={`td-lift border-2 ${q.isCorrect ? "border-emerald-500/30" : "border-destructive/25"}`}>
                <CardContent className="space-y-3 p-4 sm:p-5">
                  {/* رأس السؤال */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-xl font-black text-white ${
                        q.isCorrect ? "bg-emerald-600" : "bg-destructive"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <QuestionTypeBadge type={q.type as QuestionTypeClient} />
                    <span className="rounded-lg bg-muted px-2 py-0.5 text-xs font-black text-muted-foreground">
                      <span dir="ltr" className="tabular-nums">{q.awarded}/{q.points}</span> درجة
                    </span>
                    <span className="ms-auto flex items-center gap-1 text-sm font-black">
                      {q.isCorrect ? (
                        <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="h-5 w-5" /> صح
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-destructive">
                          <XCircle className="h-5 w-5" /> غلط
                        </span>
                      )}
                    </span>
                  </div>

                  <p className="font-bold leading-relaxed">{q.text}</p>

                  {q.imageUrl && (
                    <img
                      src={q.imageUrl}
                      alt={`صورة السؤال ${i + 1}`}
                      className="max-h-64 w-full rounded-xl border border-border/70 object-contain"
                      referrerPolicy="no-referrer"
                    />
                  )}

                  {/* إجابتي × الصحيحة */}
                  <div className="space-y-2">
                    <div
                      className={`rounded-xl border p-3 text-sm ${
                        q.isCorrect
                          ? "border-emerald-500/30 bg-emerald-500/5"
                          : "border-destructive/30 bg-destructive/5"
                      }`}
                    >
                      <span className="font-black text-muted-foreground">إجابتك: </span>
                      <span className="font-black">
                        {q.myLabel ?? (isChoice ? "—" : q.myAnswer?.trim() ? q.myAnswer : "ما جاوبت")}
                      </span>
                    </div>
                    {!q.isCorrect && (
                      <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm">
                        <span className="font-black text-emerald-700 dark:text-emerald-400">الإجابة الصحيحة: </span>
                        <span className="font-black text-emerald-700 dark:text-emerald-400">
                          {q.correctLabel ?? q.correctAnswer}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* الشرح */}
                  {q.explanation && (
                    <div className="flex gap-2 rounded-xl bg-muted/70 p-3 text-sm leading-relaxed">
                      <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <p>
                        <span className="font-black">الشرح: </span>
                        {q.explanation}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </section>
    </div>
  );
}
