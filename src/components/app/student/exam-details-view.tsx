"use client";

// ═══════════════════════════════════════════════════════
// تفاصيل امتحان: القواعد + محاولاتي + زر البدء
// ═══════════════════════════════════════════════════════

import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Clock, ListChecks, Repeat, Trophy, PlayCircle, FileQuestion, Hourglass } from "lucide-react";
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
import { useAuth } from "@/components/app/providers";
import { AttemptStatusBadge, formatArabicDate, percentageColor } from "@/components/app/shared/format";
import { fetchExamDetailsData } from "@/lib/demo-data";
import { Reveal3D } from "@/components/app/three-d";

export function ExamDetailsView({ examId }: { examId: string }) {
  const { navigate, back } = useRouter();
  const { user } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ["exam-details", examId, user?.id ?? "guest"],
    queryFn: () => fetchExamDetailsData(examId),
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-52 rounded-xl" />
        <Skeleton className="h-64 rounded-2xl" />
        <Skeleton className="h-48 rounded-2xl" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <FileQuestion className="h-12 w-12 text-muted-foreground/50" />
          <p className="font-bold text-muted-foreground">الامتحان مش موجود أو مش متاح</p>
          <Button onClick={() => navigate("/exams")} variant="secondary" className="rounded-xl font-bold">
            امتحانات تانية
          </Button>
        </CardContent>
      </Card>
    );
  }

  const { exam, attempts } = data;
  // الزائر لازم يسجل دخول قبل بدء الامتحان
  const startExam = () => {
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(`/exam/${exam.id}/take`)}`);
      return;
    }
    navigate(`/exam/${exam.id}/take`);
  };
  const attemptsUsed = attempts.length;
  const hasActive = attempts.some((a) => a.status === "IN_PROGRESS");
  const exhausted = attemptsUsed >= exam.maxAttempts && !hasActive;
  const finishedAttempts = attempts.filter((a) => a.status !== "IN_PROGRESS");
  const bestPct = finishedAttempts.length
    ? Math.max(...finishedAttempts.map((a) => a.percentage ?? 0))
    : null;

  return (
    <div className="relative mx-auto max-w-3xl space-y-5">
      {/* هالات سائلة ناعمة خلف المحتوى */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <span className="liquid-blob absolute -top-24 -end-20 h-[320px] w-[320px] bg-[#B4762A]/[0.08] blur-3xl" />
        <span className="liquid-blob liquid-blob-slow absolute -bottom-24 -start-24 h-[300px] w-[300px] bg-[#6B5642]/[0.07] blur-3xl" />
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
            <BreadcrumbPage className="line-clamp-1 font-black">{exam.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* رأس الامتحان */}
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" onClick={back} aria-label="رجوع">
          <ArrowRight className="h-5 w-5" />
        </Button>
        <p className="text-sm font-bold text-muted-foreground">{exam.subject}</p>
      </div>

      <Reveal3D>
      <Card className="card-pro relative">
        <CardContent className="space-y-5 p-5 sm:p-7">
          <div className="space-y-2 text-center">
            <h1 className="font-display-ar text-[24px] font-black leading-snug">{exam.title}</h1>
            {exam.description && <p className="text-sm leading-relaxed text-muted-foreground">{exam.description}</p>}
          </div>

          {/* القواعد */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { icon: ListChecks, label: "عدد الأسئلة", value: `${exam.questionCount}` },
              { icon: Clock, label: "المدة", value: `${exam.durationMin} دقيقة` },
              { icon: Repeat, label: "المحاولات", value: `${attemptsUsed}/${exam.maxAttempts}` },
              { icon: Trophy, label: "مجموع الدرجات", value: `${exam.totalPoints}` },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="td-lift flex flex-col items-center gap-1 rounded-2xl border border-border/60 bg-card/70 p-3 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_10px_18px_-14px_rgba(42,33,27,0.45)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_10px_18px_-12px_rgba(0,0,0,0.7)]"
                >
                  <span className="icon-tile h-9 w-9 rounded-xl">
                    <Icon className="h-4.5 w-4.5" style={{ width: 18, height: 18 }} />
                  </span>
                  <span className="mt-1 text-lg font-black">{item.value}</span>
                  <span className="text-xs font-bold text-muted-foreground">{item.label}</span>
                </div>
              );
            })}
          </div>

          {bestPct !== null && (
            <p className="text-center text-sm font-bold text-muted-foreground">
              أفضل نتيجة ليك: <span className={`font-black ${percentageColor(bestPct)}`}>{bestPct}%</span>
            </p>
          )}

          {/* زر البدء */}
          {hasActive ? (
            <div className="space-y-2">
              <Button
                onClick={startExam}
                className="h-14 w-full gap-2 rounded-2xl bg-primary text-base font-black text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_14px_26px_-14px_rgba(42,33,27,0.55)] hover:bg-primary/92"
                size="lg"
              >
                <Hourglass className="h-6 w-6" /> استكمل المحاولة الجارية
              </Button>
              <p className="text-center text-xs font-bold text-amber-600 dark:text-amber-400">
                عندك محاولة شغالة — كمّل قبل ما الوقت يخلص!
              </p>
            </div>
          ) : exhausted ? (
            <div className="space-y-2">
              <Button disabled className="h-14 w-full rounded-2xl text-base font-black" size="lg">
                خلصت محاولاتك ({exam.maxAttempts}/{exam.maxAttempts})
              </Button>
              {attempts[0] && (
                <Button
                  onClick={() => navigate(`/result/${attempts[0].id}`)}
                  variant="secondary"
                  className="h-12 w-full rounded-2xl font-bold"
                >
                  شوف نتيجة آخر محاولة
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <Button
                onClick={startExam}
                className="h-14 w-full gap-2 rounded-2xl bg-primary text-base font-black text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_14px_26px_-14px_rgba(42,33,27,0.55)] hover:bg-primary/92"
                size="lg"
              >
                <PlayCircle className="h-6 w-6" /> ابدأ الامتحان
              </Button>
              {!user && (
                <p className="text-center text-xs font-bold text-muted-foreground">
                  سجّل دخولك عشان تبدأ الامتحان وتحفظ نتيجتك
                </p>
              )}
            </div>
          )}

          <p className="text-center text-xs text-muted-foreground">
            ⚠️ الوقت بيبدأ أول ما تدوس «ابدأ» والامتحان بيتسلم تلقائيًا لو الوقت خلص
          </p>
        </CardContent>
      </Card>
      </Reveal3D>

      {/* محاولاتي */}
      {attempts.length > 0 && (
        <Card className="card-pro relative">
          <CardContent className="p-4 sm:p-5">
            <h2 className="mb-3 font-black">محاولاتي في الامتحان ده</h2>
            <div className="space-y-2.5">
              {attempts.map((a) => (
                <button
                  key={a.id}
                  onClick={() => a.status !== "IN_PROGRESS" && navigate(`/result/${a.id}`)}
                  className={`flex w-full flex-wrap items-center justify-between gap-2 rounded-xl border border-border/60 p-3 text-start transition-colors ${
                    a.status !== "IN_PROGRESS" ? "hover:bg-muted/60" : "opacity-80"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <AttemptStatusBadge status={a.status} />
                    <span className="text-sm font-bold text-muted-foreground">{formatArabicDate(a.startedAt)}</span>
                  </div>
                  {a.percentage !== null ? (
                    <span className={`text-lg font-black ${percentageColor(a.percentage)}`}>
                      {a.score}/{a.totalPoints} ({a.percentage}%)
                    </span>
                  ) : (
                    <span className="text-sm font-bold text-muted-foreground">—</span>
                  )}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
