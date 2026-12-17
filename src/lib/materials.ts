// ═══════════════════════════════════════════════════════
// أنواع المحتوى المشتركة بين السيرفر والواجهة
// محاضرات وسكاشن (ملفات + فيديوهات)، حل شيتات، أسئلة سنين سابقة
// ═══════════════════════════════════════════════════════

export type MaterialScope = "LECTURE" | "SECTION" | "GENERAL";
export type MaterialKind = "FILE" | "VIDEO" | "SHEET" | "PAST";

export const MATERIAL_SCOPES: MaterialScope[] = ["LECTURE", "SECTION", "GENERAL"];
export const MATERIAL_KINDS: MaterialKind[] = ["FILE", "VIDEO", "SHEET", "PAST"];

export interface MaterialCategory {
  key: string;
  scope: MaterialScope;
  kind: MaterialKind;
  label: string;
  short: string;
}

/** الستة أنواع اللي الأدمن بيختار منها */
export const MATERIAL_CATEGORIES: MaterialCategory[] = [
  { key: "lecture-file", scope: "LECTURE", kind: "FILE", label: "ملف محاضرة", short: "ملفات" },
  { key: "lecture-video", scope: "LECTURE", kind: "VIDEO", label: "فيديو شرح محاضرة", short: "فيديوهات" },
  { key: "section-file", scope: "SECTION", kind: "FILE", label: "ملف سكشن", short: "ملفات" },
  { key: "section-video", scope: "SECTION", kind: "VIDEO", label: "فيديو شرح سكشن", short: "فيديوهات" },
  { key: "sheet", scope: "GENERAL", kind: "SHEET", label: "حل شيت", short: "حل شيتات" },
  { key: "past", scope: "GENERAL", kind: "PAST", label: "أسئلة سنين سابقة", short: "سنين سابقة" },
];

export function categoryKey(scope: string, kind: string): string {
  return `${String(scope).toLowerCase()}-${String(kind).toLowerCase()}`;
}

export function categoryLabel(scope: string, kind: string): string {
  const found = MATERIAL_CATEGORIES.find(
    (c) => c.scope === scope && c.kind === kind
  );
  return found?.label ?? "ملف";
}

export function isMaterialScope(value: unknown): value is MaterialScope {
  return MATERIAL_SCOPES.includes(String(value) as MaterialScope);
}

export function isMaterialKind(value: unknown): value is MaterialKind {
  return MATERIAL_KINDS.includes(String(value) as MaterialKind);
}
