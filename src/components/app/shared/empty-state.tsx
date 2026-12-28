"use client";

// ═══════════════════════════════════════════════════════
// حالة القائمة الفاضية — أيقونة 3D عايمة + جملة + زر
// ═══════════════════════════════════════════════════════

import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Ring3D } from "@/components/app/three-d";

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
    <div className="card-3d relative overflow-hidden rounded-[26px] border-dashed px-6 py-12 text-center">
      <span aria-hidden className="pointer-events-none absolute -top-16 start-1/4 h-44 w-44 rounded-full bg-[#B4762A]/12 blur-3xl" />
      <div className="relative flex flex-col items-center gap-4">
        <div className="stage-near relative grid h-24 w-24 place-items-center">
          <Ring3D className="absolute inset-0 h-24 w-24 opacity-70" />
          <span className="icon-3d td-float h-16 w-16 !rounded-3xl">
            <Icon className="h-8 w-8" />
          </span>
        </div>
        <div className="space-y-1.5">
          <p className="text-emboss font-display-ar text-lg font-black text-foreground">{title}</p>
          {description && (
            <p className="mx-auto max-w-sm text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {actionLabel && onAction && (
          <Button onClick={onAction} className="btn-3d-gold mt-1 h-12 rounded-2xl px-6 font-black">
            {actionLabel}
          </Button>
        )}
      </div>
    </div>
  );
}
