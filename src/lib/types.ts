// ═══════════════════════════════════════════════════════
// الأنواع المشتركة بين السيرفر والعميل
// ═══════════════════════════════════════════════════════

export interface PublicUser {
  id: string;
  email: string;
  name: string;
  role: "STUDENT" | "ADMIN";
}

export type QuestionTypeClient = "MCQ" | "TRUE_FALSE" | "SHORT_ANSWER";

/** سؤال كما يظهر للطالب أثناء الامتحان (بدون الإجابة الصحيحة) */
export interface SafeQuestion {
  id: string;
  order: number;
  type: QuestionTypeClient;
  text: string;
  imageUrl?: string | null;
  options: string[];
  points: number;
}

/** سؤال مع التصحيح — يظهر بعد التسليم فقط */
export interface ReviewedQuestion extends SafeQuestion {
  correctAnswer: string;
  correctIndexLabel?: string | null;
  explanation?: string | null;
  myAnswer: string | null;
  myAnswerLabel?: string | null;
  isCorrect: boolean;
  awarded: number;
}

export interface ExamListItem {
  id: string;
  title: string;
  subject: string;
  description?: string | null;
  durationMin: number;
  maxAttempts: number;
  published: boolean;
  scope: "LECTURE" | "SECTION";
  questionCount: number;
  totalPoints: number;
  myAttemptsUsed: number;
  hasActiveAttempt: boolean;
  bestScore?: number | null;
  createdAt?: string | null;
}

export interface AttemptSummary {
  id: string;
  examId: string;
  examTitle: string;
  examSubject: string;
  status: "IN_PROGRESS" | "SUBMITTED" | "EXPIRED";
  score: number | null;
  totalPoints: number | null;
  percentage: number | null;
  startedAt: string;
  submittedAt?: string | null;
  durationMin: number;
}

export interface LectureItem {
  id: string;
  title: string;
  subject: string;
  description?: string | null;
  scope: "LECTURE" | "SECTION" | "GENERAL";
  kind: "FILE" | "VIDEO" | "SHEET" | "PAST";
  videoUrl?: string | null;
  pdfUrl?: string | null;
  createdAt: string;
}

export interface SummaryItem {
  id: string;
  title: string;
  subject: string;
  description?: string | null;
  pdfUrl?: string | null;
  createdAt: string;
}

export interface AdminResultRow {
  attemptId: string;
  studentName: string;
  studentEmail: string;
  examTitle: string;
  examSubject: string;
  score: number | null;
  totalPoints: number | null;
  percentage: number | null;
  status: "IN_PROGRESS" | "SUBMITTED" | "EXPIRED";
  startedAt: string;
  submittedAt?: string | null;
}

export interface AdminStats {
  studentsCount: number;
  attemptsCount: number;
  examsCount: number;
  publishedExams: number;
  lecturesCount: number;
  summariesCount: number;
  perExam: {
    examId: string;
    title: string;
    subject: string;
    attemptsCount: number;
    avgPercentage: number | null;
    bestPercentage: number | null;
  }[];
}
