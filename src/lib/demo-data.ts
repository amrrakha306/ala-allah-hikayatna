// ═══════════════════════════════════════════════════════
// بيانات الكتالوج + دوال التحميل المشتركة
// - النسخة الثابتة (GitHub Pages): بيانات من src/data
// - النسخة العادية: بتقرأ من الـ API العام (بدون تسجيل للعرض)
// ═══════════════════════════════════════════════════════

import type { ExamListItem, LectureItem, SummaryItem } from "@/lib/types";
import { EXAM_ITEMS, FILE_ITEMS, LECTURE_ITEMS, SUMMARY_ITEMS } from "@/data";

export const IS_DEMO = process.env.NEXT_PUBLIC_DEMO === "1";
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** مسار أصل ثابت مع البادئة (GitHub Pages) */
export function assetUrl(path: string): string {
  return `${BASE_PATH}${path}`;
}

/** مسار محلي (يبدأ بـ /) ياخد البادئة، والرابط الخارجي يفضل زي ما هو */
function withBase(file: string): string {
  return file.startsWith("/") ? assetUrl(file) : file;
}

const api = assetUrl;

// ─── امتحانات ─────────────────────────────────────────────

export const DEMO_EXAMS: ExamListItem[] = EXAM_ITEMS.map((exam) => ({
  ...exam,
  published: true,
  myAttemptsUsed: 0,
  hasActiveAttempt: false,
  bestScore: null,
}));

// ─── محاضرات وسكاشن وملفات إضافية ────────────────────────

export const DEMO_MATERIALS: LectureItem[] = [
  ...LECTURE_ITEMS.map((item) => ({
    id: item.id,
    title: item.title,
    subject: item.subject,
    description: item.description,
    scope: item.scope,
    kind: item.kind,
    videoUrl: item.fileType === "video" ? withBase(item.file) : null,
    pdfUrl: item.fileType === "pdf" ? withBase(item.file) : null,
    createdAt: item.createdAt,
  })),
  ...FILE_ITEMS.map((item) => ({
    id: item.id,
    title: item.title,
    subject: item.subject,
    description: item.description,
    scope: item.scope,
    kind: item.kind,
    videoUrl: null,
    pdfUrl: withBase(item.file),
    createdAt: item.createdAt,
  })),
];

// ─── ملخصات ───────────────────────────────────────────────

export const DEMO_SUMMARIES: SummaryItem[] = SUMMARY_ITEMS.map((item) => ({
  id: item.id,
  title: item.title,
  subject: item.subject,
  description: item.description,
  pdfUrl: withBase(item.file),
  createdAt: item.createdAt,
}));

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
