"use client";

// ═══════════════════════════════════════════════════════
// أدوات الكتالوج المشتركة: بحث + فلتر بالسكشن + ترتيب
// نفس الشكل في كل القوائم (امتحانات، محاضرات، سكاشن، ملفات، ملخصات)
// ═══════════════════════════════════════════════════════

import { ArrowDownWideNarrow, ArrowUpNarrowWide, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";

export type CatalogSort = "newest" | "alpha";

export interface CatalogItem {
  title: string;
  description?: string | null;
  subject: string;
  createdAt?: string | null;
}

/** فلترة فورية بالعنوان والوصف */
export function filterBySearch<T extends CatalogItem>(items: T[], search: string): T[] {
  const q = search.trim().toLowerCase();
  if (!q) return items;
  return items.filter(
    (item) =>
      item.title.toLowerCase().includes(q) || (item.description ?? "").toLowerCase().includes(q)
  );
}

/** فلترة بالسكشن (المادة) — فاضي = الكل */
export function filterBySubject<T extends CatalogItem>(items: T[], subject: string): T[] {
  if (!subject) return items;
  return items.filter((item) => item.subject === subject);
}

/** ترتيب: الأحدث أو الأبجدي */
export function sortCatalog<T extends CatalogItem>(items: T[], sort: CatalogSort): T[] {
  const copy = [...items];
  if (sort === "alpha") {
    copy.sort((a, b) => a.title.localeCompare(b.title, "ar"));
  } else {
    copy.sort((a, b) => {
      const ta = a.createdAt ? Date.parse(a.createdAt) : 0;
      const tb = b.createdAt ? Date.parse(b.createdAt) : 0;
      return (Number.isNaN(tb) ? 0 : tb) - (Number.isNaN(ta) ? 0 : ta);
    });
  }
  return copy;
}

export function uniqueSubjects(items: CatalogItem[]): string[] {
  return [...new Set(items.map((i) => i.subject))];
}

export function CatalogToolbar({
  search,
  onSearch,
  placeholder,
  subjects,
  subject,
  onSubject,
  sort,
  onSort,
  searchLabel,
}: {
  search: string;
  onSearch: (value: string) => void;
  placeholder: string;
  subjects: string[];
  subject: string;
  onSubject: (value: string) => void;
  sort: CatalogSort;
  onSort: (value: CatalogSort) => void;
  searchLabel: string;
}) {
  const chipBase = "whitespace-nowrap rounded-xl px-4 py-2 text-sm font-bold transition-colors";
  return (
    <div className="space-y-3">
      {/* البحث */}
      <div className="relative max-w-xl">
        <Search className="absolute start-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder={placeholder}
          className="h-12 rounded-xl ps-11 text-base"
          aria-label={searchLabel}
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearch("")}
            className="absolute end-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-muted-foreground hover:bg-muted"
            aria-label="مسح البحث"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        {/* فلتر السكشن */}
        <div
          className="nice-scroll -mx-1 flex min-w-0 flex-1 gap-1.5 overflow-x-auto px-1 pb-1"
          role="group"
          aria-label="فلترة بالسكشن"
        >
          <button
            type="button"
            aria-pressed={subject === ""}
            onClick={() => onSubject("")}
            className={`${chipBase} ${
              subject === ""
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-muted text-muted-foreground hover:bg-muted/70 hover:text-foreground"
            }`}
          >
            الكل
          </button>
          {subjects.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={subject === s}
              onClick={() => onSubject(subject === s ? "" : s)}
              className={`${chipBase} ${
                subject === s
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-muted text-muted-foreground hover:bg-muted/70 hover:text-foreground"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {/* الترتيب */}
        <div
          className="flex shrink-0 items-center gap-1 self-start rounded-xl bg-muted p-1 sm:self-auto"
          role="group"
          aria-label="ترتيب النتائج"
        >
          <button
            type="button"
            aria-pressed={sort === "newest"}
            onClick={() => onSort("newest")}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
              sort === "newest"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <ArrowDownWideNarrow className="h-3.5 w-3.5" /> الأحدث
          </button>
          <button
            type="button"
            aria-pressed={sort === "alpha"}
            onClick={() => onSort("alpha")}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
              sort === "alpha"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <ArrowUpNarrowWide className="h-3.5 w-3.5" /> الأبجدي
          </button>
        </div>
      </div>
    </div>
  );
}
