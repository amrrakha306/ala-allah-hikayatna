"use client";

// ═══════════════════════════════════════════════════════
// عنوان صفحة هادي: مربع أيقونة + عنوان + وصف + عدّاد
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
    <div className="relative">
      <div className="flex items-center gap-3.5 pb-5">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 10, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: EASE_SOFT }}
          className="icon-tile icon-tile-gold h-12 w-12"
        >
          <Icon style={{ width: 21, height: 21 }} />
        </motion.div>

        <div className="min-w-0">
          <motion.h1
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_SOFT }}
            className="font-display-ar text-[24px] font-black leading-tight md:text-[28px]"
          >
            {title}
          </motion.h1>
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_SOFT, delay: 0.06 }}
            className="mt-1 text-[13px] leading-relaxed text-muted-foreground"
          >
            {subtitle}
          </motion.p>
        </div>

        {aside ? <div className="ms-auto shrink-0">{aside}</div> : null}
      </div>
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-border/80" />
      <span
        aria-hidden
        className="absolute bottom-0 start-0 h-px w-24 bg-gradient-to-l from-[#c9964f] to-transparent"
      />
    </div>
  );
}
