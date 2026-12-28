"use client";

// ═══════════════════════════════════════════════════════
// عارض المحتوى: PDF (ملف مرفوع أو Drive) أو فيديو (YouTube)
// قبل الفتح بيتأكد إن الملف موجود فعلاً ونوع محتواه صح
// (GitHub Pages بترجّع صفحة HTML لأي مسار مش موجود)
// ═══════════════════════════════════════════════════════

import { useCallback, useEffect, useState } from "react";
import { Download, Lock, FileText, FileX2, Loader2, RefreshCw } from "lucide-react";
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

/** رابط محلي على نفس الموقع (يحتاج تحقق صارم) */
function isLocalUrl(url: string): boolean {
  if (url.startsWith("/")) return true;
  try {
    return new URL(url, window.location.origin).origin === window.location.origin;
  } catch {
    return false;
  }
}

type Availability = "checking" | "ready" | "missing";

/**
 * يتأكد إن الملف متاح فعلاً:
 * - PDF محلي: لازم HEAD يرجّع 200 و content-type فيه pdf
 * - فيديو يوتيوب: رابط معروف → متاح
 * - أي رابط خارجي تاني: HEAD لو الإجابة HTML أو 404 → غير متاح
 */
async function checkAvailability(url: string, kind: "pdf" | "video"): Promise<boolean> {
  const local = isLocalUrl(url);

  if (kind === "video" && !local && getVideoEmbedUrl(url) !== url) {
    // رابط يوتيوب صالح — الـ iframe هو اللي بيتحقق من التشغيل
    return true;
  }

  try {
    const res = await fetch(url, { method: "HEAD", cache: "no-store" });
    if (!res.ok) return local ? false : res.status !== 404 && res.status !== 410;
    const type = (res.headers.get("content-type") ?? "").toLowerCase();
    if (kind === "pdf") {
      if (type.includes("pdf") || type.includes("octet-stream")) return true;
      // صفحة HTML معناها الملف مش موجود (GitHub Pages / Drive)
      if (type.includes("text/html")) return false;
      // روابط خارجية بترفض طلب HEAD أو ترجع نوع غريب — نسيبها تفتح
      return !local;
    }
    // فيديو
    if (type.startsWith("video/") || type.includes("octet-stream")) return true;
    if (type.includes("text/html")) return false;
    return !local;
  } catch {
    // فشل الشبكة على رابط خارجي (CORS) — مش معناه إن الملف ناقص
    return !local && kind === "pdf";
  }
}

/** زر إعادة المحاولة + رسالة واضحة */
function MissingState({
  kind,
  onRetry,
}: {
  kind: "pdf" | "video";
  onRetry: () => void;
}) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 px-5 text-center" role="alert">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <FileX2 className="h-8 w-8" />
      </span>
      <div className="space-y-1">
        <p className="text-base font-black text-foreground">
          {kind === "pdf" ? "الملف غير متاح" : "الفيديو غير متاح"}
        </p>
        <p className="mx-auto max-w-sm text-sm leading-relaxed text-muted-foreground">
          {kind === "pdf"
            ? "الملف مش موجود على السيرفر دلوقتي. جرّب تاني، أو اختار عنصر تاني من الكتالوج."
            : "رابط الفيديو مش شغال أو مش موجود. جرّب تاني، أو اختار عنصر تاني."}
        </p>
      </div>
      <Button type="button" onClick={onRetry} variant="secondary" className="gap-1.5 rounded-xl font-bold">
        <RefreshCw className="h-4 w-4" /> جرّب تاني
      </Button>
    </div>
  );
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
  const [status, setStatus] = useState<Availability>("checking");
  const [attempt, setAttempt] = useState(0);

  const runCheck = useCallback(() => {
    if (!url) {
      setStatus("missing");
      return;
    }
    let cancelled = false;
    setStatus("checking");
    checkAvailability(url, kind).then((ok) => {
      if (!cancelled) setStatus(ok ? "ready" : "missing");
    });
    return () => {
      cancelled = true;
    };
  }, [url, kind]);

  useEffect(() => {
    if (!open) {
      setStatus("checking");
      return;
    }
    return runCheck();
  }, [open, runCheck, attempt]);

  const embedUrl =
    status === "ready" && url ? (kind === "pdf" ? getPdfEmbedUrl(url) : getVideoEmbedUrl(url)) : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-[88dvh] max-w-4xl flex-col gap-3 rounded-[24px] border-border p-4 shadow-[0_40px_90px_-40px_rgba(0,0,0,0.6)] sm:p-5" dir="rtl">
        <DialogHeader className="flex-row items-center justify-between space-y-0 pe-9 text-start">
          <div className="min-w-0 flex-1">
            <DialogTitle className="truncate text-base font-black sm:text-lg">
              <span className="me-2 inline-flex">{kind === "pdf" ? <FileText className="h-5 w-5 text-primary" /> : null}</span>
              {title}
            </DialogTitle>
            <DialogDescription className="sr-only">
              {kind === "pdf" ? "عرض ملف PDF" : "تشغيل الفيديو"}
            </DialogDescription>
          </div>
          {status === "ready" && url && downloadBlocked ? (
            <Button
              type="button"
              variant="secondary"
              onClick={onDownloadBlocked}
              className="gap-1.5 rounded-xl font-bold"
            >
              <Lock className="h-4 w-4" /> تحميل
            </Button>
          ) : status === "ready" && url ? (
            <Button asChild variant="secondary" className="gap-1.5 rounded-xl font-bold">
              <a href={url} download target="_blank" rel="noopener noreferrer">
                <Download className="h-4 w-4" /> تحميل
              </a>
            </Button>
          ) : null}
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-hidden rounded-2xl border border-border/70 bg-muted">
          {status === "checking" ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-muted-foreground" aria-live="polite">
              <Loader2 className="h-7 w-7 animate-spin text-primary" />
              <p className="text-sm font-bold">بنتأكد إن الملف متاح…</p>
            </div>
          ) : status === "missing" ? (
            <MissingState kind={kind} onRetry={() => setAttempt((n) => n + 1)} />
          ) : embedUrl ? (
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

        {status === "ready" && (
          <p className="text-center text-xs text-muted-foreground">
            لو الملف مش ظاهر فوق، حمّله من زر «تحميل»
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}
