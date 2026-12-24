// ═══════════════════════════════════════════════════════
// بيانات الكتالوج + دوال التحميل المشتركة
// - النسخة العادية: بتقرأ من الـ API العام (بدون تسجيل للعرض)
// - نسخة GitHub Pages الثابتة (NEXT_PUBLIC_DEMO=1): بيانات مضمّنة
// ═══════════════════════════════════════════════════════

import type { ExamListItem, LectureItem, SummaryItem } from "@/lib/types";

export const IS_DEMO = process.env.NEXT_PUBLIC_DEMO === "1";
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** مسار أصل ثابت مع البادئة (GitHub Pages) */
export function assetUrl(path: string): string {
  return `${BASE_PATH}${path}`;
}

const api = assetUrl;

const SAMPLE_LECTURE = assetUrl("/uploads/sample-lecture-1.pdf");
const SAMPLE_SUMMARY = assetUrl("/uploads/sample-summary-1.pdf");

// ─── امتحانات تجريبية ─────────────────────────────────────

export const DEMO_EXAMS: ExamListItem[] = [
  {
    id: "demo-exam-1",
    title: "امتحان تجريبي — تغذية المجتمع",
    subject: "تغذية المجتمع",
    description: "أسئلة اختيار من متعدد وصح وخطأ على أول محاضرتين.",
    durationMin: 10,
    maxAttempts: 2,
    published: true,
    scope: "LECTURE",
    questionCount: 6,
    totalPoints: 10,
    myAttemptsUsed: 0,
    hasActiveAttempt: false,
    bestScore: null,
    createdAt: "2026-12-18T10:00:00.000Z",
  },
  {
    id: "demo-exam-2",
    title: "امتحان تجريبي — الفيتامينات",
    subject: "كيمياء حيوية",
    description: "أهم الفيتامينات ومصادرها وأعراض نقصها.",
    durationMin: 15,
    maxAttempts: 2,
    published: true,
    scope: "LECTURE",
    questionCount: 8,
    totalPoints: 16,
    myAttemptsUsed: 0,
    hasActiveAttempt: false,
    bestScore: null,
    createdAt: "2026-12-14T10:00:00.000Z",
  },
  {
    id: "demo-exam-3",
    title: "امتحان — الأمن الغذائي وسوء التغذية",
    subject: "تغذية المجتمع",
    description: "مفاهيم الأمن الغذائي وأركانه وسوء التغذية.",
    durationMin: 12,
    maxAttempts: 2,
    published: true,
    scope: "LECTURE",
    questionCount: 5,
    totalPoints: 10,
    myAttemptsUsed: 0,
    hasActiveAttempt: false,
    bestScore: null,
    createdAt: "2026-12-10T10:00:00.000Z",
  },
  {
    id: "demo-exam-4",
    title: "امتحان سكشن — تقييم الحالة الغذائية",
    subject: "تغذية المجتمع",
    description: "القياسات الأنثروبومترية ومؤشر كتلة الجسم.",
    durationMin: 12,
    maxAttempts: 3,
    published: true,
    scope: "SECTION",
    questionCount: 5,
    totalPoints: 10,
    myAttemptsUsed: 0,
    hasActiveAttempt: false,
    bestScore: null,
    createdAt: "2026-12-08T10:00:00.000Z",
  },
  {
    id: "demo-exam-5",
    title: "امتحان سكشن — المعادن والفقر الدم",
    subject: "كيمياء حيوية",
    description: "الحديد والزنك والكالسيوم وأهم مصادرها.",
    durationMin: 10,
    maxAttempts: 3,
    published: true,
    scope: "SECTION",
    questionCount: 5,
    totalPoints: 10,
    myAttemptsUsed: 0,
    hasActiveAttempt: false,
    bestScore: null,
    createdAt: "2026-12-04T10:00:00.000Z",
  },
  {
    id: "demo-exam-6",
    title: "امتحان — فسيولوجيا التغذية والهضم",
    subject: "فسيولوجيا",
    description: "الهضم والامتصاص في الجهاز الهضمي.",
    durationMin: 20,
    maxAttempts: 2,
    published: true,
    scope: "LECTURE",
    questionCount: 10,
    totalPoints: 20,
    myAttemptsUsed: 0,
    hasActiveAttempt: false,
    bestScore: null,
    createdAt: "2026-11-28T10:00:00.000Z",
  },
];

// ─── محاضرات وسكاشن وملفات تجريبية ────────────────────────

export const DEMO_MATERIALS: LectureItem[] = [
  {
    id: "demo-mat-1",
    title: "المحاضرة الأولى — مقدمة في تغذية المجتمع",
    subject: "تغذية المجتمع",
    description: "مفاهيم أساسية وملخص المحاضرة على شكل PDF.",
    scope: "LECTURE",
    kind: "FILE",
    videoUrl: null,
    pdfUrl: SAMPLE_LECTURE,
    createdAt: "2026-12-16T09:00:00.000Z",
  },
  {
    id: "demo-mat-2",
    title: "المحاضرة الثانية — تقييم الحالة الغذائية",
    subject: "تغذية المجتمع",
    description: "طرق التقييم والقياسات المستخدمة.",
    scope: "LECTURE",
    kind: "VIDEO",
    videoUrl: "https://www.youtube.com/watch?v=k3_J0h4DqeQ",
    pdfUrl: null,
    createdAt: "2026-12-12T09:00:00.000Z",
  },
  {
    id: "demo-mat-3",
    title: "المحاضرة الثالثة — الأمن الغذائي",
    subject: "تغذية المجتمع",
    description: "أركان الأمن الغذائي وأسباب سوء التغذية.",
    scope: "LECTURE",
    kind: "FILE",
    videoUrl: null,
    pdfUrl: SAMPLE_LECTURE,
    createdAt: "2026-12-06T09:00:00.000Z",
  },
  {
    id: "demo-mat-4",
    title: "المحاضرة الرابعة — الفيتامينات",
    subject: "كيمياء حيوية",
    description: "الفيتامينات الذائبة في الدهون والماء وأعراض نقصها.",
    scope: "LECTURE",
    kind: "VIDEO",
    videoUrl: "https://www.youtube.com/watch?v=cWPM3f1n-c4",
    pdfUrl: null,
    createdAt: "2026-12-02T09:00:00.000Z",
  },
  {
    id: "demo-mat-5",
    title: "سكشن 1 — حل أسئلة الأمن الغذائي",
    subject: "تغذية المجتمع",
    description: "شرح خطوة بخطوة لأهم الأسئلة.",
    scope: "SECTION",
    kind: "FILE",
    videoUrl: null,
    pdfUrl: SAMPLE_LECTURE,
    createdAt: "2026-12-15T09:00:00.000Z",
  },
  {
    id: "demo-mat-6",
    title: "سكشن 2 — تقييم غذائي عملي",
    subject: "تغذية المجتمع",
    description: "قياسات الوزن والطول ومحيط الذراع.",
    scope: "SECTION",
    kind: "VIDEO",
    videoUrl: "https://www.youtube.com/watch?v=k3_J0h4DqeQ",
    pdfUrl: null,
    createdAt: "2026-12-09T09:00:00.000Z",
  },
  {
    id: "demo-mat-7",
    title: "حل شيت 1 — مقدمة تغذية المجتمع",
    subject: "تغذية المجتمع",
    description: "إجابات نموذجية على أسئلة الشيت الأول.",
    scope: "GENERAL",
    kind: "SHEET",
    videoUrl: null,
    pdfUrl: SAMPLE_LECTURE,
    createdAt: "2026-12-13T09:00:00.000Z",
  },
  {
    id: "demo-mat-8",
    title: "حل شيت 2 — الفيتامينات",
    subject: "كيمياء حيوية",
    description: "إجابات نموذجية على أسئلة الفيتامينات.",
    scope: "GENERAL",
    kind: "SHEET",
    videoUrl: null,
    pdfUrl: SAMPLE_LECTURE,
    createdAt: "2026-12-07T09:00:00.000Z",
  },
  {
    id: "demo-mat-9",
    title: "أسئلة سنة 2025 — تغذية المجتمع",
    subject: "تغذية المجتمع",
    description: "امتحان آخر العام مع توزيع الدرجات.",
    scope: "GENERAL",
    kind: "PAST",
    videoUrl: null,
    pdfUrl: SAMPLE_LECTURE,
    createdAt: "2026-12-11T09:00:00.000Z",
  },
  {
    id: "demo-mat-10",
    title: "أسئلة سنة 2025 — كيمياء حيوية",
    subject: "كيمياء حيوية",
    description: "امتحان آخر العام مع توزيع الدرجات.",
    scope: "GENERAL",
    kind: "PAST",
    videoUrl: null,
    pdfUrl: SAMPLE_LECTURE,
    createdAt: "2026-12-05T09:00:00.000Z",
  },
];

// ─── ملخصات تجريبية ───────────────────────────────────────

export const DEMO_SUMMARIES: SummaryItem[] = [
  {
    id: "demo-sum-1",
    title: "ملخص شامل — سوء التغذية والأمن الغذائي",
    subject: "تغذية المجتمع",
    description: "أهم النقاط في سوء التغذية والأمن الغذائي في ملخص واحد.",
    pdfUrl: SAMPLE_SUMMARY,
    createdAt: "2026-12-17T09:00:00.000Z",
  },
  {
    id: "demo-sum-2",
    title: "ملخص الفيتامينات — المصادر والنقص",
    subject: "كيمياء حيوية",
    description: "جدول الفيتامينات ومصادرها وأعراض نقص كل واحد.",
    pdfUrl: SAMPLE_SUMMARY,
    createdAt: "2026-12-12T09:00:00.000Z",
  },
  {
    id: "demo-sum-3",
    title: "ملخص تقييم الحالة الغذائية",
    subject: "تغذية المجتمع",
    description: "المؤشرات الأنثروبومترية وطرق التقييم باختصار.",
    pdfUrl: SAMPLE_SUMMARY,
    createdAt: "2026-12-08T09:00:00.000Z",
  },
  {
    id: "demo-sum-4",
    title: "ملخص المعادن والفقر الدم",
    subject: "كيمياء حيوية",
    description: "الحديد والزنك والكالسيوم ونقص كل معدن.",
    pdfUrl: SAMPLE_SUMMARY,
    createdAt: "2026-12-03T09:00:00.000Z",
  },
  {
    id: "demo-sum-5",
    title: "ملخص الهضم والامتصاص",
    subject: "فسيولوجيا",
    description: "مراحل الهضم وأماكن الامتصاص في الجهاز الهضمي.",
    pdfUrl: SAMPLE_SUMMARY,
    createdAt: "2026-11-29T09:00:00.000Z",
  },
];

// ─── دوال التحميل ─────────────────────────────────────────

export async function fetchExamsList(): Promise<ExamListItem[]> {
  if (IS_DEMO) return DEMO_EXAMS;
  const res = await fetch(api("/api/exams"));
  if (!res.ok) throw new Error("فشل تحميل الامتحانات");
  const data = await res.json();
  return data.exams;
}

export async function fetchMaterialsList(scope: "LECTURE" | "SECTION" | "GENERAL"): Promise<LectureItem[]> {
  if (IS_DEMO) return DEMO_MATERIALS.filter((m) => m.scope === scope);
  const res = await fetch(api(`/api/lectures?scope=${encodeURIComponent(scope)}`));
  if (!res.ok) throw new Error("فشل تحميل المحتوى");
  const data = await res.json();
  return data.lectures;
}

export async function fetchSummariesList(): Promise<SummaryItem[]> {
  if (IS_DEMO) return DEMO_SUMMARIES;
  const res = await fetch(api("/api/summaries"));
  if (!res.ok) throw new Error("فشل تحميل الملخصات");
  const data = await res.json();
  return data.summaries;
}

export interface ExamDetailsData {
  exam: {
    id: string;
    title: string;
    subject: string;
    description?: string | null;
    durationMin: number;
    maxAttempts: number;
    questionCount: number;
    totalPoints: number;
  };
  attempts: {
    id: string;
    status: "IN_PROGRESS" | "SUBMITTED" | "EXPIRED";
    score: number | null;
    totalPoints: number | null;
    percentage: number | null;
    startedAt: string;
    submittedAt?: string | null;
  }[];
}

export async function fetchExamDetailsData(examId: string): Promise<ExamDetailsData> {
  if (IS_DEMO) {
    const exam = DEMO_EXAMS.find((e) => e.id === examId);
    if (!exam) throw new Error("الامتحان مش موجود");
    return {
      exam: {
        id: exam.id,
        title: exam.title,
        subject: exam.subject,
        description: exam.description,
        durationMin: exam.durationMin,
        maxAttempts: exam.maxAttempts,
        questionCount: exam.questionCount,
        totalPoints: exam.totalPoints,
      },
      attempts: [],
    };
  }
  const res = await fetch(api(`/api/exams/${examId}`));
  if (!res.ok) throw new Error("فشل تحميل الامتحان");
  return res.json();
}
