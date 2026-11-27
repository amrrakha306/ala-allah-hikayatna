// ═══════════════════════════════════════════════════════
// التحقق من صحة بيانات السؤال (مشترك بين الإضافة والتعديل)
// ═══════════════════════════════════════════════════════

export interface QuestionInput {
  type: string;
  text: string;
  imageUrl: string | null;
  options: string[];
  correctAnswer: string;
  explanation: string | null;
  points: number;
}

export const QUESTION_TYPES = ["MCQ", "TRUE_FALSE", "SHORT_ANSWER"] as const;

export function validateQuestion(body: Record<string, unknown> | null): { data?: QuestionInput; error?: string } {
  const type = String(body?.type ?? "");
  const text = String(body?.text ?? "").trim();
  const imageUrl = String(body?.imageUrl ?? "").trim() || null;
  const explanation = String(body?.explanation ?? "").trim() || null;
  const points = Number(body?.points ?? 1);

  if (!QUESTION_TYPES.includes(type as (typeof QUESTION_TYPES)[number])) {
    return { error: "نوع السؤال غير معروف" };
  }
  if (text.length < 3) return { error: "اكتب نص السؤال (3 حروف على الأقل)" };
  if (imageUrl && !/^https?:\/\/|^\//.test(imageUrl)) return { error: "رابط الصورة غير صحيح" };
  if (explanation && explanation.length > 2000) return { error: "الشرح طويل جدًا" };
  if (!Number.isFinite(points) || points < 0.5 || points > 100)
    return { error: "درجة السؤال لازم تكون من 0.5 لـ 100" };

  if (type === "MCQ") {
    const options = Array.isArray(body?.options) ? body.options.map((o) => String(o).trim()) : [];
    if (options.length < 2 || options.length > 6) return { error: "لازم من 2 لـ 6 اختيارات" };
    if (options.some((o) => o.length < 1)) return { error: "فيه اختيار فاضي — املأ كل الاختيارات" };
    const correctAnswer = String(body?.correctAnswer ?? "");
    const idx = Number(correctAnswer);
    if (!Number.isInteger(idx) || idx < 0 || idx >= options.length)
      return { error: "حدد الإجابة الصحيحة" };
    return { data: { type, text, imageUrl, options, correctAnswer: String(idx), explanation, points } };
  }

  if (type === "TRUE_FALSE") {
    const correctAnswer = String(body?.correctAnswer ?? "");
    if (correctAnswer !== "0" && correctAnswer !== "1") return { error: "حدد الإجابة الصحيحة (صح أو غلط)" };
    return { data: { type, text, imageUrl: null, options: ["صح", "غلط"], correctAnswer, explanation, points } };
  }

  // SHORT_ANSWER
  const correctAnswer = String(body?.correctAnswer ?? "").trim();
  if (correctAnswer.length < 1) return { error: "اكتب الإجابة النموذجية للمقالي" };
  if (correctAnswer.length > 500) return { error: "الإجابة النموذجية طويلة جدًا" };
  return { data: { type, text, imageUrl, options: [], correctAnswer, explanation, points } };
}
