// ═══════════════════════════════════════════════════════
// مصدر بيانات المحاضرات والسكاشن — سطر واحد لكل عنصر
// كل عنصر فيه: مسار الملف (file) ونوعه (fileType)
// إضافة محاضرة جديدة = إضافة سطر واحد في LECTURE_ITEMS
// ═══════════════════════════════════════════════════════

export type SourceFileType = "pdf" | "video";

export interface CatalogLecture {
  id: string;
  title: string;
  subject: string;
  description: string;
  scope: "LECTURE" | "SECTION";
  kind: "FILE" | "VIDEO";
  /** مسار الملف المحلي (mp4/pdf) أو رابط الفيديو */
  file: string;
  /** نوع الملف: pdf أو video */
  fileType: SourceFileType;
  createdAt: string;
}

function lecture(
  id: string,
  title: string,
  subject: string,
  description: string,
  scope: "LECTURE" | "SECTION",
  file: string,
  fileType: SourceFileType,
  createdAt: string
): CatalogLecture {
  return { id, title, subject, description, scope, kind: fileType === "video" ? "VIDEO" : "FILE", file, fileType, createdAt };
}

export const LECTURE_ITEMS: CatalogLecture[] = [
  lecture("demo-mat-1", "المحاضرة الأولى — مقدمة في تغذية المجتمع", "تغذية المجتمع", "مفاهيم أساسية في تغذية المجتمع وأهدافها.", "LECTURE", "/uploads/lecture-01-introduction-community-nutrition.pdf", "pdf", "2026-12-16T09:00:00.000Z"),
  lecture("demo-mat-2", "المحاضرة الثانية — تقييم الحالة الغذائية", "تغذية المجتمع", "طرق التقييم والقياسات المستخدمة.", "LECTURE", "https://www.youtube.com/watch?v=k3_J0h4DqeQ", "video", "2026-12-12T09:00:00.000Z"),
  lecture("demo-mat-3", "المحاضرة الثالثة — الأمن الغذائي", "تغذية المجتمع", "أركان الأمن الغذائي وأسباب سوء التغذية.", "LECTURE", "/uploads/lecture-03-food-security.pdf", "pdf", "2026-12-06T09:00:00.000Z"),
  lecture("demo-mat-4", "المحاضرة الرابعة — الفيتامينات", "كيمياء حيوية", "الفيتامينات الذائبة في الدهون والماء وأعراض نقصها.", "LECTURE", "https://www.youtube.com/watch?v=cWPM3f1n-c4", "video", "2026-12-02T09:00:00.000Z"),
  lecture("demo-mat-5", "سكشن 1 — حل أسئلة الأمن الغذائي", "تغذية المجتمع", "شرح خطوة بخطوة لأهم الأسئلة.", "SECTION", "/uploads/section-01-food-security-answers.pdf", "pdf", "2026-12-15T09:00:00.000Z"),
  lecture("demo-mat-6", "سكشن 2 — تقييم غذائي عملي", "تغذية المجتمع", "قياسات الوزن والطول ومحيط الذراع.", "SECTION", "https://www.youtube.com/watch?v=k3_J0h4DqeQ", "video", "2026-12-09T09:00:00.000Z"),
];
