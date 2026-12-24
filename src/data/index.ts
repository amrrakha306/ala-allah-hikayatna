// ═══════════════════════════════════════════════════════
// مدخل موحّد للكتالوج: العدّادات + الأحدث
// كل الصفحات بتقرأ من هنا — مفيش أرقام مكتوبة بالإيد
// ═══════════════════════════════════════════════════════

import { EXAM_ITEMS, type CatalogExam } from "./exams";
import { LECTURE_ITEMS, type CatalogLecture } from "./lectures";
import { FILE_ITEMS, SUMMARY_ITEMS, type CatalogFile, type CatalogSummary } from "./files-summaries";

export { EXAM_ITEMS, LECTURE_ITEMS, FILE_ITEMS, SUMMARY_ITEMS };
export type { CatalogExam, CatalogLecture, CatalogFile, CatalogSummary };

export const ALL_LECTURES = LECTURE_ITEMS.filter((item) => item.scope === "LECTURE");
export const ALL_SECTIONS = LECTURE_ITEMS.filter((item) => item.scope === "SECTION");

function latestByDate<T extends { createdAt: string }>(items: T[]): T | undefined {
  return [...items].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))[0];
}

export const LATEST_LECTURE = latestByDate(ALL_LECTURES);
export const LATEST_EXAM = latestByDate(EXAM_ITEMS);
export const LATEST_SUMMARY = latestByDate(SUMMARY_ITEMS);

export const CATALOG_COUNTS = {
  exams: EXAM_ITEMS.length,
  lectures: ALL_LECTURES.length,
  sections: ALL_SECTIONS.length,
  files: FILE_ITEMS.length,
  summaries: SUMMARY_ITEMS.length,
};
