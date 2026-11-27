"use client";

// ═══════════════════════════════════════════════════════
// هيكل لوحة الأدمن: عنوان + تبويبات تنقل
// ═══════════════════════════════════════════════════════

import type { ReactNode } from "react";
import { ShieldCheck } from "lucide-react";
import { useRouter } from "@/components/app/router";

const ADMIN_TABS = [
  { key: "", label: "نظرة عامة" },
  { key: "exams", label: "الامتحانات" },
  { key: "lectures", label: "المحاضرات" },
  { key: "summaries", label: "الملخصات" },
  { key: "results", label: "النتايج" },
  { key: "stats", label: "الإحصائيات" },
];

export function AdminLayout({ children }: { children: ReactNode }) {
  const { route, navigate } = useRouter();
  const sub = route.segments[1] ?? "";

  return (
    <div className="space-y-5">
      {/* رأس اللوحة */}
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/12 text-primary">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-xl font-black md:text-2xl">لوحة الأدمن</h1>
          <p className="text-sm text-muted-foreground">إدارة الامتحانات والمحتوى ومتابعة الطلبة</p>
        </div>
      </div>

      {/* التبويبات */}
      <nav className="nice-scroll -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1" aria-label="تبويبات الأدمن">
        {ADMIN_TABS.map((tab) => {
          const isActive = sub === tab.key;
          return (
            <button
              key={tab.key || "overview"}
              onClick={() => navigate(`/admin${tab.key ? `/${tab.key}` : ""}`)}
              className={`whitespace-nowrap rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-muted text-muted-foreground hover:bg-muted/70 hover:text-foreground"
              }`}
              aria-current={isActive ? "page" : undefined}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      <div>{children}</div>
    </div>
  );
}
