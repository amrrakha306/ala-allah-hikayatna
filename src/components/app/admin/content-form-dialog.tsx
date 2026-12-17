"use client";

// ═══════════════════════════════════════════════════════
// حوار مشترك: نموذج إضافة/تعديل محاضرة أو ملخص
// (رفع ملف PDF أو لصق رابط + رابط فيديو للمحاضرات)
// ═══════════════════════════════════════════════════════

import { useRef, useState } from "react";
import { Loader2, Save, Upload, X, FileText, Link2, Youtube } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { MATERIAL_CATEGORIES, categoryKey, type MaterialKind, type MaterialScope } from "@/lib/materials";

export interface ContentDraft {
  id?: string;
  title: string;
  subject: string;
  description: string;
  videoUrl: string; // للمحاضرات فقط
  pdfUrl: string;
  scope: MaterialScope;
  kind: MaterialKind;
}

export function emptyContentDraft(
  category?: { scope: MaterialScope; kind: MaterialKind }
): ContentDraft {
  return {
    title: "",
    subject: "",
    description: "",
    videoUrl: "",
    pdfUrl: "",
    scope: category?.scope ?? "LECTURE",
    kind: category?.kind ?? "FILE",
  };
}

export function ContentFormDialog({
  kind,
  draft,
  onClose,
  onSave,
  saving,
}: {
  kind: "lecture" | "summary";
  draft: ContentDraft;
  onClose: () => void;
  onSave: (draft: ContentDraft) => void;
  saving: boolean;
}) {
  const { toast } = useToast();
  const [local, setLocal] = useState<ContentDraft>(draft);
  const [uploading, setUploading] = useState(false);
  const [uploadedName, setUploadedName] = useState<string | null>(
    draft.pdfUrl?.startsWith("/uploads/") ? draft.pdfUrl.split("/").pop() ?? null : null
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isLecture = kind === "lecture";
  const set = (patch: Partial<ContentDraft>) => setLocal((d) => ({ ...d, ...patch }));

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") {
      toast({ title: "الملف لازم يكون PDF", variant: "destructive" });
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "فشل رفع الملف");
      set({ pdfUrl: data.url });
      setUploadedName(file.name);
      toast({ title: "الملف اترفع ✅" });
    } catch (err) {
      toast({ title: err instanceof Error ? err.message : "فشل رفع الملف", variant: "destructive" });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function handleSave() {
    if (local.title.trim().length < 3) {
      toast({ title: "العنوان قصير جدًا (3 حروف على الأقل)", variant: "destructive" });
      return;
    }
    if (local.subject.trim().length < 2) {
      toast({ title: "اكتب اسم المادة", variant: "destructive" });
      return;
    }
    if (!isLecture && !local.pdfUrl.trim()) {
      toast({ title: "لازم ملف PDF أو رابط له", variant: "destructive" });
      return;
    }
    if (isLecture && !local.videoUrl.trim() && !local.pdfUrl.trim()) {
      toast({ title: "ضيف رابط فيديو أو ملف PDF على الأقل", variant: "destructive" });
      return;
    }
    onSave(local);
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[88vh] max-w-2xl overflow-y-auto rounded-2xl p-5" dir="rtl">
        <DialogHeader className="space-y-1 text-start">
          <DialogTitle className="text-lg font-black">
            {local.id ? (isLecture ? "تعديل المحاضرة" : "تعديل الملخص") : isLecture ? "محاضرة جديدة" : "ملخص جديد"}
          </DialogTitle>
          <DialogDescription>
            {isLecture ? "بيانات المحاضرة + رابط فيديو أو ملف PDF" : "بيانات الملخص + ملف PDF أو رابط له"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* نوع المحتوى — للمحاضرات والسكاشن والشيتات والسنين */}
          {isLecture && (
            <div className="space-y-2">
              <Label className="font-bold">نوع المحتوى *</Label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {MATERIAL_CATEGORIES.map((cat) => {
                  const isActive = categoryKey(local.scope, local.kind) === cat.key;
                  return (
                    <button
                      key={cat.key}
                      type="button"
                      onClick={() => set({ scope: cat.scope, kind: cat.kind })}
                      aria-pressed={isActive}
                      className={`rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                        isActive
                          ? "border-primary bg-primary text-primary-foreground shadow-sm"
                          : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label className="font-bold">العنوان *</Label>
              <Input
                value={local.title}
                onChange={(e) => set({ title: e.target.value })}
                placeholder={isLecture ? "المحاضرة الثانية — ..." : "ملخص الامتحان — ..."}
                className="h-11 rounded-xl"
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <Label className="font-bold">المادة *</Label>
              <Input
                value={local.subject}
                onChange={(e) => set({ subject: e.target.value })}
                placeholder="تغذية المجتمع"
                className="h-11 rounded-xl"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="font-bold">الوصف (اختياري)</Label>
            <Textarea
              value={local.description}
              onChange={(e) => set({ description: e.target.value })}
              placeholder="وصف مختصر يساعد الطلبة…"
              className="min-h-20 rounded-xl"
            />
          </div>

          {/* الفيديو — للمحاضرات فقط */}
          {isLecture && (
            <>
              <Separator />
              <div className="space-y-2">
                <Label className="flex items-center gap-1.5 font-bold">
                  <Youtube className="h-4 w-4 text-primary" /> رابط فيديو (اختياري)
                </Label>
                <Input
                  dir="ltr"
                  value={local.videoUrl}
                  onChange={(e) => set({ videoUrl: e.target.value })}
                  placeholder="https://youtube.com/watch?v=..."
                  className="h-11 rounded-xl text-start"
                />
                <p className="text-xs text-muted-foreground">يدعم روابط يوتيوب المباشرة</p>
              </div>
            </>
          )}

          <Separator />

          {/* ملف PDF: رفع أو لصق رابط */}
          <div className="space-y-3">
            <Label className="flex items-center gap-1.5 font-bold">
              <FileText className="h-4 w-4 text-primary" /> ملف PDF {isLecture ? "(اختياري لو فيه فيديو)" : "*"}
            </Label>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {/* رفع ملف */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-border/80 p-4 text-center transition-colors hover:border-primary/50 hover:bg-muted/40 disabled:opacity-60"
              >
                {uploading ? (
                  <Loader2 className="h-7 w-7 animate-spin text-primary" />
                ) : (
                  <Upload className="h-7 w-7 text-primary" />
                )}
                <span className="text-sm font-black">{uploading ? "بيترفع…" : "ارفع ملف PDF"}</span>
                <span className="text-xs text-muted-foreground">بحد أقصى 20 ميجا</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf"
                onChange={handleFileChange}
                className="hidden"
                aria-label="اختيار ملف PDF"
              />

              {/* لصق رابط */}
              <div className="space-y-2">
                <div className="relative">
                  <Link2 className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    dir="ltr"
                    value={local.pdfUrl}
                    onChange={(e) => {
                      set({ pdfUrl: e.target.value });
                      setUploadedName(null);
                    }}
                    placeholder="أو الصق رابط (Drive مثلًا)"
                    className="h-11 rounded-xl ps-10 text-start"
                  />
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  روابط Google Drive بتتحول للمعاينة داخل التطبيق تلقائيًا
                </p>
              </div>
            </div>

            {/* حالة الملف المرفوع */}
            {local.pdfUrl && (
              <div className="flex items-center justify-between gap-2 rounded-xl bg-emerald-500/10 px-3.5 py-2.5 text-sm">
                <span className="flex min-w-0 items-center gap-2 font-bold text-emerald-700 dark:text-emerald-400">
                  <FileText className="h-4 w-4 shrink-0" />
                  <span className="truncate">
                    {uploadedName ?? (local.pdfUrl.startsWith("/uploads/") ? "ملف مرفوع" : "رابط خارجي")}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    set({ pdfUrl: "" });
                    setUploadedName(null);
                  }}
                  className="rounded-lg p-1 text-muted-foreground hover:bg-muted"
                  aria-label="إزالة الملف"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={onClose} className="rounded-xl font-bold">
            إلغاء
          </Button>
          <Button type="button" onClick={handleSave} disabled={saving || uploading} className="gap-2 rounded-xl font-extrabold">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {local.id ? "احفظ التعديل" : "ضيف"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
