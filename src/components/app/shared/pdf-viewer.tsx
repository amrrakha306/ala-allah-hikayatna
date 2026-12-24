"use client";

// ═══════════════════════════════════════════════════════
// عارض المحتوى: PDF (ملف مرفوع أو Drive) أو فيديو (YouTube)
// داخل التطبيق + زر تحميل
// ═══════════════════════════════════════════════════════

import { Download, Lock, FileText } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

/** تحويل روابط Google Drive إلى وضع المعاينة */
export function getPdfEmbedUrl(url: string): string {
  // ملف مرفوع على السيرفر → iframe مباشر
  if (url.startsWith("/")) return url;
  // Google Drive: /file/d/ID/view أو ?id=ID
  const driveMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (driveMatch) return `https://drive.google.com/file/d/${driveMatch[1]}/preview`;
  const idParam = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idParam && url.includes("drive.google.com")) {
    return `https://drive.google.com/file/d/${idParam[1]}/preview`;
  }
  // أي رابط آخر → محاولة مباشرة
  return url;
}

/** تحويل روابط يوتيوب إلى embed */
export function getVideoEmbedUrl(url: string): string {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{6,})/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return `https://www.youtube.com/embed/${m[1]}`;
  }
  return url;
}

export function ContentViewer({
  open,
  onOpenChange,
  title,
  url,
  kind,
  downloadBlocked = false,
  onDownloadBlocked,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  url: string | null;
  kind: "pdf" | "video";
  /** التحميل يحتاج تسجيل دخول */
  downloadBlocked?: boolean;
  onDownloadBlocked?: () => void;
}) {
  const embedUrl = url ? (kind === "pdf" ? getPdfEmbedUrl(url) : getVideoEmbedUrl(url)) : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-[88dvh] max-w-4xl flex-col gap-3 rounded-2xl p-4 sm:p-5" dir="rtl">
        <DialogHeader className="flex-row items-center justify-between space-y-0 text-start">
          <div className="min-w-0 flex-1">
            <DialogTitle className="truncate text-base font-black sm:text-lg">
              <span className="me-2 inline-flex">{kind === "pdf" ? <FileText className="h-5 w-5 text-primary" /> : null}</span>
              {title}
            </DialogTitle>
            <DialogDescription className="sr-only">
              {kind === "pdf" ? "عرض ملف PDF" : "تشغيل الفيديو"}
            </DialogDescription>
          </div>
          {url && downloadBlocked ? (
            <Button
              type="button"
              variant="secondary"
              onClick={onDownloadBlocked}
              className="gap-1.5 rounded-xl font-bold"
            >
              <Lock className="h-4 w-4" /> تحميل
            </Button>
          ) : url ? (
            <Button asChild variant="secondary" className="gap-1.5 rounded-xl font-bold">
              <a href={url} download target="_blank" rel="noopener noreferrer">
                <Download className="h-4 w-4" /> تحميل
              </a>
            </Button>
          ) : null}
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-hidden rounded-xl border border-border/70 bg-muted">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={title}
              className="h-full w-full border-0"
              allow="autoplay; fullscreen; accelerometer; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">مفيش محتوى</div>
          )}
        </div>

        <p className="text-center text-xs text-muted-foreground">
          لو الملف مش ظاهر فوق، حمّله من زر «تحميل»
        </p>
      </DialogContent>
    </Dialog>
  );
}
