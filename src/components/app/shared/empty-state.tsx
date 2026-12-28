"use client";

// ═══════════════════════════════════════════════════════
// حالة القائمة الفاضية — أيقونة هادية + جملة + زر
// ═══════════════════════════════════════════════════════

import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal3D } from "@/components/app/three-d";

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <Reveal3D>
      <div className="card-pro relative overflow-hidden px-6 py-14 text-center">
        <span aria-hidden className="ring-soft -top-16 start-1/2 h-44 w-44 -translate-x-1/2" />
        <div className="relative mx-auto flex max-w-sm flex-col items-center gap-4">
          <span className="icon-tile h-14 w-14 rounded-2xl">
            <Icon style={{ width: 24, height: 24 }} />
          </span>
          <div className="space-y-1.5">
            <p className="font-display-ar text-[18px] font-black text-foreground">{title}</p>
            {description && (
              <p className="text-[13px] leading-relaxed text-muted-foreground">{description}</p>
            )}
          </div>
          {actionLabel && onAction && (
            <Button
              onClick={onAction}
              className="mt-1 h-11 rounded-2xl bg-primary px-5 text-[13.5px] font-black text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_20px_-12px_rgba(42,33,27,0.5)] hover:bg-primary/92"
            >
              {actionLabel}
            </Button>
          )}
        </div>
      </div>
    </Reveal3D>
  );
}
