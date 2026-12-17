"use client";

// ═══════════════════════════════════════════════════════
// معاينة للزائر: 3 عناصر من الامتحانات أو المحاضرات
// أي محاولة للدخول على المحتوى → صفحة التسجيل
// ═══════════════════════════════════════════════════════

import { useQuery } from "@tanstack/react-query";
import { FileQuestion, Video, Clock, ListChecks, Lock, ArrowLeft } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "@/components/app/router";
import { EmptyState } from "@/components/app/shared/empty-state";

interface PreviewExam {
  id: string;
  title: string;
  subject: string;
  description: string | null;
  durationMin: number;
  questionCount: number;
}
interface PreviewLecture {
  id: string;
  title: string;
  subject: string;
  description: string | null;
}

// في النسخة الثابتة (GitHub Pages) مفيش API — بنعرض بيانات تجريبية للتوضيح
const DEMO = process.env.NEXT_PUBLIC_DEMO === "1";
const DEMO_PREVIEW: { exams: PreviewExam[]; lectures: PreviewLecture[] } = {
  exams: [
    {
      id: "demo-exam-1",
      title: "امتحان تجريبي — تغذية المجتمع",
      subject: "تغذية المجتمع",
      description: "أسئلة اختيار من متعدد وصح وخطأ على أول محاضرتين.",
      durationMin: 10,
      questionCount: 6,
    },
    {
      id: "demo-exam-2",
      title: "امتحان تجريبي — الفيتامينات",
      subject: "كيمياء حيوية",
      description: "أهم الفيتامينات ومصادرها وأعراض نقصها.",
      durationMin: 15,
      questionCount: 8,
    },
    {
      id: "demo-exam-3",
      title: "امتحان تجريبي — الأمن الغذائي",
      subject: "تغذية المجتمع",
      description: "مفاهيم الأمن الغذائي وسوء التغذية.",
      durationMin: 12,
      questionCount: 5,
    },
  ],
  lectures: [
    {
      id: "demo-lecture-1",
      title: "المحاضرة الأولى — مقدمة في تغذية المجتمع",
      subject: "تغذية المجتمع",
      description: "مفاهيم أساسية وملخص المحاضرة على شكل PDF.",
    },
    {
      id: "demo-lecture-2",
      title: "المحاضرة الثانية — تقييم الحالة الغذائية",
      subject: "تغذية المجتمع",
      description: "طرق التقييم والقياسات المستخدمة.",
    },
    {
      id: "demo-lecture-3",
      title: "سكشن — حل أسئلة الأمن الغذائي",
      subject: "تغذية المجتمع",
      description: "شرح خطوة بخطوة لأهم الأسئلة.",
    },
  ],
};

async function fetchPreview(): Promise<{ exams: PreviewExam[]; lectures: PreviewLecture[] }> {
  try {
    const res = await fetch("/api/public/preview", { cache: "no-store" });
    if (!res.ok) throw new Error("فشل تحميل المعاينة");
    return res.json();
  } catch (err) {
    if (DEMO) return DEMO_PREVIEW;
    throw err;
  }
}

export function GuestPreview({ kind }: { kind: "exams" | "lectures" }) {
  const { navigate } = useRouter();
  const { data, isLoading } = useQuery({ queryKey: ["public-preview"], queryFn: fetchPreview });

  const isExams = kind === "exams";
  const items = isExams ? data?.exams ?? [] : data?.lectures ?? [];
  const Icon = isExams ? FileQuestion : Video;

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/12 text-primary">
          <Icon className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-xl font-black md:text-2xl">{isExams ? "الامتحانات" : "المحاضرات"}</h1>
          <p className="text-sm text-muted-foreground">
            {isExams
              ? "دي معاينة — سجّل دخول عشان تبدأ الامتحان"
              : "دي معاينة — سجّل دخول عشان تتفرج على المحاضرات"}
          </p>
        </div>
      </div>

      {/* شريط المعاينة */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/20 bg-primary/8 p-4">
        <p className="flex items-center gap-2 text-sm font-bold text-foreground">
          <Lock className="h-4 w-4 text-primary" />
          المحتوى الكامل للأعضاء — دي {items.length > 0 ? items.length : "3"} عناصر للمعاينة بس
        </p>
        <Button
          onClick={() => navigate("/login?mode=register")}
          className="h-10 gap-1.5 rounded-xl font-bold"
        >
          سجّل دخول <ArrowLeft className="h-4 w-4" />
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : items.length > 0 ? (
        <div className="stagger-children grid gap-3 lg:grid-cols-2">
          {items.map((item, i) => (
            <Card
              key={item.id}
              className="cursor-pointer border-border/70 shadow-sm transition-transform hover:-translate-y-1"
              onClick={() => navigate("/login?mode=register")}
            >
              <CardContent
                className={`space-y-2 p-4 sm:p-5 ${i > 0 ? "pointer-events-none select-none blur-[2.5px]" : ""}`}
                aria-hidden={i > 0}
              >
                <p className="text-xs font-bold text-primary">{item.subject}</p>
                <h3 className="font-black leading-snug">{item.title}</h3>
                {item.description && (
                  <p className="line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
                )}
                {isExams && "questionCount" in item && (
                  <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-xs font-bold text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <ListChecks className="h-3.5 w-3.5" /> {item.questionCount} سؤال
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" /> {item.durationMin} دقيقة
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Icon}
          title={isExams ? "لسه مفيش امتحانات منشورة" : "لسه مفيش محاضرات"}
          description="سجّل حسابك وهتلاقي كل جديد أول ما ينزل."
          actionLabel="اعمل حساب"
          onAction={() => navigate("/login?mode=register")}
        />
      )}
    </div>
  );
}
