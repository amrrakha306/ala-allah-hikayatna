"use client";

// ═══════════════════════════════════════════════════════
// عنوان صفحة 3D — أيقونة بعمق + حلقة بتلف + خط بينمو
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
    <div className="relative flex items-center gap-3.5 border-b border-border/70 pb-5">
      {/* موشن جرافيك: هالة ذهبية + شبكة خفيفة ورا العنوان */}
      <span
        aria-hidden
        className="animate-drift pointer-events-none absolute -top-12 start-0 h-32 w-32 rounded-full bg-[#B4762A]/14 blur-2xl"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -top-6 end-6 h-20 w-20 rounded-full bg-[#EBC68C]/12 blur-2xl"
      />

      <div className="stage-near relative shrink-0">
        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.6, rotateY: -60, rotateX: 20 }}
          animate={{ opacity: 1, scale: 1, rotateY: 0, rotateX: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
          className="icon-3d icon-3d-gold h-14 w-14 !rounded-2xl"
          style={{ transformStyle: "preserve-3d" }}
        >
          <motion.span
            aria-hidden
            className="absolute -inset-1 rounded-[20px] border border-[#B4762A]/45"
            animate={reduce ? undefined : { rotateY: [0, 180, 360], opacity: [0.5, 0.9, 0.5] }}
            transition={{ duration: 7, repeat: Infinity, ease: "linear" }}
          />
          <Icon className="relative h-6 w-6" style={{ transform: "translateZ(16px)" }} />
        </motion.div>
        <span
          aria-hidden
          className="animate-spin-slow pointer-events-none absolute -inset-2 rounded-[24px] border border-dashed border-[#B4762A]/30"
        />
      </div>

      <div className="min-w-0">
        <motion.h1
          initial={reduce ? false : { opacity: 0, y: 14, rotateX: 24 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: 0.5, ease: EASE_SOFT }}
          style={{ transformPerspective: 700 }}
          className="text-emboss font-display-ar text-2xl font-black md:text-[30px]"
        >
          {title}
        </motion.h1>
        <motion.p
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_SOFT, delay: 0.1 }}
          className="mt-1 text-[13px] text-muted-foreground"
        >
          {subtitle}
        </motion.p>
      </div>

      {aside ? (
        <div className="ms-auto shrink-0" style={{ transform: "translateZ(20px)" }}>
          {aside}
        </div>
      ) : null}

      {/* خط ذهبي بينمو من اليمين */}
      <motion.span
        aria-hidden
        initial={reduce ? false : { scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.65, ease: EASE_SOFT, delay: 0.08 }}
        className="absolute inset-x-0 -bottom-px h-px origin-right bg-gradient-to-l from-transparent via-[#B4762A]/70 to-transparent"
      />
    </div>
  );
}
