"use client";

// ═══════════════════════════════════════════════════════
// عنوان صفحة متحرّك — نفس الإيقاع في كل صفحات المحتوى
// أيقونة بتقفز + حلقة بتنبض + بلوب ذهبي بيدرِفت + خط بينمو
// ═══════════════════════════════════════════════════════

import { motion, useReducedMotion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { EASE_SOFT } from "@/components/app/motion";

export function PageHeading({
  icon: Icon,
  title,
  subtitle,
  aside,
}: {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  aside?: ReactNode;
}) {
  const reduce = useReducedMotion() === true;

  return (
    <div className="relative flex items-center gap-3.5 border-b border-border/70 pb-4">
      {/* موشن جرافيك: هالة ذهبية بتتحرك بهدوء ورا الأيقونة */}
      <span
        aria-hidden
        className="animate-drift pointer-events-none absolute -top-10 start-2 h-24 w-24 rounded-full bg-warning/12 blur-2xl"
      />

      <motion.div
        initial={reduce ? false : { opacity: 0, scale: 0.72, rotate: -10 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 330, damping: 21 }}
        className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/[0.08] text-primary ring-1 ring-primary/15"
      >
        <motion.span
          aria-hidden
          className="absolute inset-0 rounded-2xl ring-1 ring-primary/30"
          animate={reduce ? undefined : { scale: [1, 1.16, 1], opacity: [0.55, 0, 0.55] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
        />
        <Icon className="relative h-6 w-6" />
      </motion.div>

      <div className="min-w-0">
        <motion.h1
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_SOFT }}
          className="font-display-ar text-xl font-black md:text-2xl"
        >
          {title}
        </motion.h1>
        <motion.p
          initial={reduce ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE_SOFT, delay: 0.1 }}
          className="mt-0.5 text-[13px] text-muted-foreground"
        >
          {subtitle}
        </motion.p>
      </div>

      {aside ? <div className="ms-auto shrink-0">{aside}</div> : null}

      {/* خط ذهبي بينمو من اليمين */}
      <motion.span
        aria-hidden
        initial={reduce ? false : { scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.65, ease: EASE_SOFT, delay: 0.08 }}
        className="absolute inset-x-0 -bottom-px h-px origin-right bg-gradient-to-l from-transparent via-warning/60 to-transparent"
      />
    </div>
  );
}
