"use client";

// ═══════════════════════════════════════════════════════
// حالة القائمة الفاضية — أيقونة + جملة + زر
// ═══════════════════════════════════════════════════════

import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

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
    <Card className="border-dashed border-border/80 bg-card/50">
      <CardContent className="flex flex-col items-center gap-3 px-6 py-12 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Icon className="h-8 w-8" />
        </span>
        <div className="space-y-1">
          <p className="text-base font-black text-foreground">{title}</p>
          {description && (
            <p className="mx-auto max-w-sm text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {actionLabel && onAction && (
          <Button onClick={onAction} className="mt-1 rounded-xl font-bold">
            {actionLabel}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
