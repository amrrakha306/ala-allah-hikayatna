// ═══════════════════════════════════════════════════════
// مصدر بيانات الملفات الإضافية والملخصات — سطر واحد لكل عنصر
// كل عنصر فيه: مسار الملف (file) ونوعه (fileType)
// ═══════════════════════════════════════════════════════

export type LibraryFileKind = "SHEET" | "PAST";
export type SummaryFileType = "pdf";

export interface CatalogFile {
  id: string;
  title: string;
  subject: string;
  description: string;
  scope: "GENERAL";
  kind: LibraryFileKind;
  /** مسار ملف الـ PDF */
  file: string;
  /** نوع الملف */
  fileType: "pdf";
  createdAt: string;
}

export interface CatalogSummary {
  id: string;
  title: string;
  subject: string;
  description: string;
  /** مسار ملف الـ PDF */
  file: string;
  /** نوع الملف */
  fileType: SummaryFileType;
  createdAt: string;
}

function fileItem(
  id: string,
  title: string,
  subject: string,
  description: string,
  kind: LibraryFileKind,
  file: string,
  createdAt: string
): CatalogFile {
  return { id, title, subject, description, scope: "GENERAL", kind, file, fileType: "pdf", createdAt };
}

function summary(
  id: string,
  title: string,
  subject: string,
  description: string,
  file: string,
  createdAt: string
): CatalogSummary {
  return { id, title, subject, description, file, fileType: "pdf", createdAt };
}

export const FILE_ITEMS: CatalogFile[] = [
  fileItem("demo-mat-7", "حل شيت 1 — مقدمة تغذية المجتمع", "تغذية المجتمع", "إجابات نموذجية على أسئلة الشيت الأول.", "SHEET", "/uploads/sheet-01-introduction-community-nutrition.pdf", "2026-12-13T09:00:00.000Z"),
  fileItem("demo-mat-8", "حل شيت 2 — الفيتامينات", "كيمياء حيوية", "إجابات نموذجية على أسئلة الفيتامينات.", "SHEET", "/uploads/sheet-02-vitamins.pdf", "2026-12-07T09:00:00.000Z"),
  fileItem("demo-mat-9", "أسئلة سنة 2025 — تغذية المجتمع", "تغذية المجتمع", "امتحان آخر العام مع توزيع الدرجات.", "PAST", "/uploads/past-2025-community-nutrition.pdf", "2026-12-11T09:00:00.000Z"),
  fileItem("demo-mat-10", "أسئلة سنة 2025 — كيمياء حيوية", "كيمياء حيوية", "امتحان آخر العام مع توزيع الدرجات.", "PAST", "/uploads/past-2025-biochemistry.pdf", "2026-12-05T09:00:00.000Z"),
];

export const SUMMARY_ITEMS: CatalogSummary[] = [
  summary("demo-sum-1", "ملخص شامل — سوء التغذية والأمن الغذائي", "تغذية المجتمع", "أهم النقاط في سوء التغذية والأمن الغذائي في ملخص واحد.", "/uploads/summary-malnutrition-food-security.pdf", "2026-12-17T09:00:00.000Z"),
  summary("demo-sum-2", "ملخص الفيتامينات — المصادر والنقص", "كيمياء حيوية", "جدول الفيتامينات ومصادرها وأعراض نقص كل واحد.", "/uploads/summary-vitamins.pdf", "2026-12-12T09:00:00.000Z"),
  summary("demo-sum-3", "ملخص تقييم الحالة الغذائية", "تغذية المجتمع", "المؤشرات الأنثروبومترية وطرق التقييم باختصار.", "/uploads/summary-nutritional-assessment.pdf", "2026-12-08T09:00:00.000Z"),
  summary("demo-sum-4", "ملخص المعادن والفقر الدم", "كيمياء حيوية", "الحديد والزنك والكالسيوم ونقص كل معدن.", "/uploads/summary-minerals-anemia.pdf", "2026-12-03T09:00:00.000Z"),
  summary("demo-sum-5", "ملخص الهضم والامتصاص", "فسيولوجيا", "مراحل الهضم وأماكن الامتصاص في الجهاز الهضمي.", "/uploads/summary-digestion-absorption.pdf", "2026-11-29T09:00:00.000Z"),
];
