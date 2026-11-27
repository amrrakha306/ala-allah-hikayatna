// ═══════════════════════════════════════════════════════
// تصحيح الإجابات (Grading)
// MCQ / TRUE_FALSE: مطابقة الفهرس
// SHORT_ANSWER: مطابقة النص بعد توحيد العربية (يقبل بدائل مفصولة بـ |)
// ═══════════════════════════════════════════════════════

export type QuestionType = "MCQ" | "TRUE_FALSE" | "SHORT_ANSWER";

export interface GradeableQuestion {
  type: string;
  options: string; // JSON array
  correctAnswer: string;
  points: number;
}

/** توحيد النص العربي/الإنجليزي للمقارنة العادلة */
export function normalizeAnswer(raw: string): string {
  return (raw ?? "")
    .toString()
    .trim()
    .toLowerCase()
    // إزالة التشكيل والتطويل
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    // توحيد الهمزات والألف
    .replace(/[أإآٱ]/g, "ا")
    // ة → ه ، ى → ي
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    // إزالة علامات الترقيم والمسافات الزائدة
    .replace(/[.,،؛:!؟?'"()\[\]{}\-_/\\]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** فك خيارات السؤال من JSON */
export function parseOptions(optionsJson: string): string[] {
  try {
    const parsed = JSON.parse(optionsJson);
    return Array.isArray(parsed) ? parsed.map((o) => String(o)) : [];
  } catch {
    return [];
  }
}

/**
 * تصحيح إجابة واحدة.
 * value: الإجابة المرسلة (فهرس كنص للاختيارات، أو النص للمقالي)
 * ترجع { isCorrect, awarded } — awarded = الدرجة المستحقة
 */
export function gradeAnswer(
  question: GradeableQuestion,
  value: string | null | undefined
): { isCorrect: boolean; awarded: number } {
  if (question.type === "SHORT_ANSWER") {
    if (!value || !value.trim()) return { isCorrect: false, awarded: 0 };
    const accepted = question.correctAnswer
      .split("|")
      .map((a) => normalizeAnswer(a))
      .filter(Boolean);
    const given = normalizeAnswer(value);
    const isCorrect = accepted.includes(given);
    return { isCorrect, awarded: isCorrect ? question.points : 0 };
  }

  // MCQ / TRUE_FALSE: مقارنة الفهرس
  if (value === null || value === undefined || value === "") {
    return { isCorrect: false, awarded: 0 };
  }
  const isCorrect = String(value) === String(question.correctAnswer);
  return { isCorrect, awarded: isCorrect ? question.points : 0 };
}

/** تلوين رسالة النتيجة حسب النسبة */
export function scoreFeedback(percentage: number): { title: string; tone: "great" | "good" | "ok" | "bad" } {
  if (percentage >= 90) return { title: "جامد جدًا! 🔥", tone: "great" };
  if (percentage >= 75) return { title: "ممتاز! 💪", tone: "good" };
  if (percentage >= 50) return { title: "كويس! راجع شوية 👀", tone: "ok" };
  return { title: "حاول تاني، تقدر! 🌱", tone: "bad" };
}
