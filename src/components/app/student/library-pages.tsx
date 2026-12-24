"use client";

// ═══════════════════════════════════════════════════════
// صفحات المكتبة: المحاضرات، السكاشن، والملفات الإضافية
// كلها على نفس المكوّن — الاختلاف في النوع والتبويبات
// ═══════════════════════════════════════════════════════

import { Video, ClipboardList, FolderOpen } from "lucide-react";
import { LibraryView } from "@/components/app/student/library-view";

export function LecturesLibrary() {
  return (
    <LibraryView
      title="المحاضرات"
      subtitle="ملفات المحاضرات وفيديوهات الشرح — في مكان واحد"
      icon={Video}
      scope="LECTURE"
      tabs={[
        { key: "all", label: "الكل", kinds: ["FILE", "VIDEO"] },
        { key: "files", label: "ملفات المحاضرات", kinds: ["FILE"] },
        { key: "videos", label: "فيديوهات الشرح", kinds: ["VIDEO"] },
      ]}
      searchPlaceholder="دوّر على محاضرة…"
      emptyLabel="المحاضرات"
      unit={{ one: "محاضرة", two: "محاضرة", few: "محاضرات" }}
    />
  );
}

export function SectionsLibrary() {
  return (
    <LibraryView
      title="السكاشن"
      subtitle="ملفات السكاشن وفيديوهات شرحها"
      icon={ClipboardList}
      scope="SECTION"
      tabs={[
        { key: "all", label: "الكل", kinds: ["FILE", "VIDEO"] },
        { key: "files", label: "ملفات السكاشن", kinds: ["FILE"] },
        { key: "videos", label: "فيديوهات الشرح", kinds: ["VIDEO"] },
      ]}
      searchPlaceholder="دوّر على سكشن…"
      emptyLabel="السكاشن"
      unit={{ one: "سكشن", two: "سكشن", few: "سكاشن" }}
    />
  );
}

export function FilesLibrary() {
  return (
    <LibraryView
      title="ملفات إضافية"
      subtitle="حل الشيتات وأسئلة السنين السابقة"
      icon={FolderOpen}
      scope="GENERAL"
      tabs={[
        { key: "sheets", label: "حل الشيتات", kinds: ["SHEET"] },
        { key: "papers", label: "أسئلة السنين السابقة", kinds: ["PAST"] },
      ]}
      searchPlaceholder="دوّر على ملف…"
      emptyLabel="الملفات"
      unit={{ one: "ملف", two: "ملف", few: "ملفات" }}
    />
  );
}
