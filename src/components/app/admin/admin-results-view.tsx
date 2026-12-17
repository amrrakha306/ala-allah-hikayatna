"use client";

// ═══════════════════════════════════════════════════════
// لوحة النتايج: كل محاولات الطلبة + بحث + تصدير CSV
// ═══════════════════════════════════════════════════════

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ClipboardList, Download, Search, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import type { AdminResultRow } from "@/lib/types";
import {
  AttemptStatusBadge,
  formatArabicDate,
  percentageBg,
  percentageColor,
} from "@/components/app/shared/format";

async function fetchAdminResults(): Promise<AdminResultRow[]> {
  const res = await fetch("/api/admin/results");
  if (!res.ok) throw new Error("فشل تحميل النتايج");
  const data = await res.json();
  return data.results;
}

const STATUS_AR: Record<AdminResultRow["status"], string> = {
  SUBMITTED: "تم التسليم",
  EXPIRED: "انتهى الوقت",
  IN_PROGRESS: "جارية",
};

/** تحويل قيمة خلية CSV: تلف بين علامتي تنصيص مع تهريب التنصيص الداخلية
 *  + منع بدء الخلية بـ = أو + أو - أو @ (CSV injection في إكسل) */
function csvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

/** توليد ملف CSV وتنزيله — مع BOM عشان إكسل يقرا العربي صح */
function exportResultsCsv(rows: AdminResultRow[]) {
  const headers = [
    "اسم الطالب",
    "الإيميل",
    "الامتحان",
    "المادة",
    "الدرجة",
    "مجموع الدرجات",
    "النسبة %",
    "الحالة",
    "تاريخ البدء",
    "تاريخ التسليم",
  ];
  const bodyLines = rows.map((r) =>
    [
      r.studentName,
      r.studentEmail,
      r.examTitle,
      r.examSubject,
      r.score !== null ? String(r.score) : "",
      r.totalPoints !== null ? String(r.totalPoints) : "",
      r.percentage !== null ? String(r.percentage) : "",
      STATUS_AR[r.status],
      r.startedAt,
      r.submittedAt ?? "",
    ]
      .map(csvCell)
      .join(",")
  );
  // \uFEFF = BOM (ضروري لعرض العربي صح في Excel)
  const csv = `\uFEFF${[headers.map(csvCell).join(","), ...bodyLines].join("\r\n")}`;
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `نتايج-الطلبة-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function AdminResultsView() {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const { data: results, isLoading, isError } = useQuery({
    queryKey: ["admin-results"],
    queryFn: fetchAdminResults,
  });

  const filtered = useMemo(() => {
    if (!results) return [];
    const q = search.trim().toLowerCase();
    if (!q) return results;
    return results.filter(
      (r) =>
        r.studentName.toLowerCase().includes(q) ||
        r.studentEmail.toLowerCase().includes(q) ||
        r.examTitle.toLowerCase().includes(q)
    );
  }, [results, search]);

  const handleExport = () => {
    if (filtered.length === 0) return;
    exportResultsCsv(filtered);
    toast({ title: `تم تصدير ${filtered.length} محاولة كملف CSV` });
  };

  const searching = search.trim().length > 0;

  return (
    <div className="space-y-4">
      {/* الرأس + زر التصدير */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-black">لوحة النتايج</h2>
          <p className="text-sm text-muted-foreground">كل محاولات الطلبة في كل الامتحانات</p>
        </div>
        <Button
          onClick={handleExport}
          disabled={filtered.length === 0}
          className="gap-2 rounded-xl font-extrabold shadow-md"
        >
          <Download className="h-4 w-4" /> تصدير CSV
        </Button>
      </div>

      {/* شريط البحث */}
      <div className="relative">
        <Search className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="دوّر على طالب أو امتحان…"
          aria-label="بحث في النتايج"
          className="h-11 rounded-xl pe-10 ps-4 text-base font-bold"
        />
      </div>

      {/* التحميل */}
      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-5 w-40 rounded-lg" />
          <div className="space-y-3 md:hidden">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-40 rounded-2xl" />
            ))}
          </div>
          <Skeleton className="hidden h-72 rounded-2xl md:block" />
        </div>
      ) : isError ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <ClipboardList className="h-12 w-12 text-destructive/60" />
            <p className="font-bold text-muted-foreground">حصل خطأ في تحميل النتايج — جرّب تاني</p>
          </CardContent>
        </Card>
      ) : !results || results.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <ClipboardList className="h-12 w-12 text-muted-foreground/50" />
            <p className="font-bold text-muted-foreground">لسه مفيش محاولات مسجلة</p>
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <SearchX className="h-12 w-12 text-muted-foreground/50" />
            <p className="font-bold text-muted-foreground">مفيش نتايج مطابقة لبحثك</p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* عدّاد المحاولات */}
          <p className="text-sm font-bold text-muted-foreground">
            إجمالي المحاولات: {filtered.length}
            {searching ? ` (من ${results.length})` : ""}
          </p>

          {/* جدول ديسكتوب */}
          <Card className="hidden border-border/70 md:block">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="text-right">الطالب</TableHead>
                    <TableHead className="text-right">الامتحان</TableHead>
                    <TableHead className="text-right">الدرجة</TableHead>
                    <TableHead className="text-right">النسبة</TableHead>
                    <TableHead className="text-right">الحالة</TableHead>
                    <TableHead className="text-right">التاريخ</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((r) => (
                    <TableRow key={r.attemptId}>
                      <TableCell className="text-right">
                        <p className="font-bold">{r.studentName}</p>
                        <p dir="ltr" className="text-xs text-muted-foreground">
                          {r.studentEmail}
                        </p>
                      </TableCell>
                      <TableCell className="text-right">
                        <p className="max-w-56 truncate font-bold">{r.examTitle}</p>
                        <p className="text-xs font-bold text-primary">{r.examSubject}</p>
                      </TableCell>
                      <TableCell className="text-right">
                        {r.score !== null && r.totalPoints !== null ? (
                          <span dir="ltr" className="font-black tabular-nums">
                            {r.score} / {r.totalPoints}
                          </span>
                        ) : (
                          <span className="font-bold text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <span
                            className={cn(
                              "w-12 text-end font-black tabular-nums",
                              percentageColor(r.percentage)
                            )}
                          >
                            {r.percentage !== null ? `${r.percentage}%` : "—"}
                          </span>
                          <div className="h-1.5 w-14 shrink-0 overflow-hidden rounded-full bg-muted">
                            <div
                              className={cn("h-full rounded-full", percentageBg(r.percentage))}
                              style={{ width: `${r.percentage ?? 0}%` }}
                            />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <AttemptStatusBadge status={r.status} />
                      </TableCell>
                      <TableCell className="text-right text-sm text-muted-foreground">
                        {formatArabicDate(r.submittedAt ?? r.startedAt)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* كروت موبايل */}
          <div className="space-y-3 md:hidden">
            {filtered.map((r) => (
              <Card key={r.attemptId} className="border-border/70 shadow-sm">
                <CardContent className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-black">{r.studentName}</p>
                      <p dir="ltr" className="truncate text-xs text-muted-foreground">
                        {r.studentEmail}
                      </p>
                    </div>
                    <AttemptStatusBadge status={r.status} />
                  </div>
                  <div>
                    <p className="truncate text-sm font-bold">{r.examTitle}</p>
                    <p className="text-xs font-bold text-primary">{r.examSubject}</p>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-border/60 pt-3">
                    {r.score !== null && r.totalPoints !== null ? (
                      <span dir="ltr" className="font-black tabular-nums">
                        {r.score} / {r.totalPoints}
                      </span>
                    ) : (
                      <span className="font-bold text-muted-foreground">—</span>
                    )}
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
                        <div
                          className={cn("h-full rounded-full", percentageBg(r.percentage))}
                          style={{ width: `${r.percentage ?? 0}%` }}
                        />
                      </div>
                      <span
                        className={cn(
                          "w-12 text-end font-black tabular-nums",
                          percentageColor(r.percentage)
                        )}
                      >
                        {r.percentage !== null ? `${r.percentage}%` : "—"}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {formatArabicDate(r.submittedAt ?? r.startedAt)}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
