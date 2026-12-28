"use client";

// ═══════════════════════════════════════════════════════
// نظام الحركة المشترك — كل الصفحات تستخدم نفس الإيقاع
// (نفس المدة والمنحنى) عشان الإحساس يبقى واحد في الموقع كله
// وكل حاجة بتحترم «تقليل الحركة» من إعدادات الجهاز
// ═══════════════════════════════════════════════════════

import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";

/** منحنى الحركة الموحّد (خروج سريع ثم رجوع هادي) */
export const EASE_SOFT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_SOFT } },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.4, ease: EASE_SOFT } },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.94 },
  show: { opacity: 1, scale: 1, transition: { duration: 0.45, ease: EASE_SOFT } },
};

/** أبو الإيقاع المتتابع — العنصر اللي جواه بيتحرك ورا بعضه */
export function staggerParent(stagger = 0.07, delay = 0): Variants {
  return {
    hidden: {},
    show: { transition: { staggerChildren: stagger, delayChildren: delay } },
  };
}

export function useMotionOk() {
  return useReducedMotion() !== true;
}

// ─── ظهور عند الوصول للشاشة ─────────────────────────────

export function Reveal({
  children,
  className,
  delay = 0,
  y = 18,
  amount = 0.2,
  once = true,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  amount?: number;
  once?: boolean;
}) {
  const ok = useMotionOk();
  if (!ok) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount }}
      transition={{ duration: 0.5, ease: EASE_SOFT, delay }}
    >
      {children}
    </motion.div>
  );
}

// ─── قائمة بتدخل متتابع ────────────────────────────────

export function StaggerGroup({
  children,
  className,
  stagger = 0.07,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
  delay?: number;
}) {
  const ok = useMotionOk();
  if (!ok) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      variants={staggerParent(stagger, delay)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.08 }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
  y = 18,
}: {
  children: ReactNode;
  className?: string;
  y?: number;
}) {
  const ok = useMotionOk();
  if (!ok) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y },
        show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE_SOFT } },
      }}
    >
      {children}
    </motion.div>
  );
}

// ─── طفو مستمر (القطة والأيقونات الكبيرة) ──────────────

export function Float({
  children,
  className,
  amount = 8,
  duration = 5,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  amount?: number;
  duration?: number;
  delay?: number;
}) {
  const ok = useMotionOk();
  if (!ok) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      animate={{ y: [0, -amount, 0] }}
      transition={{ duration, delay, repeat: Infinity, ease: "easeInOut" }}
    >
      {children}
    </motion.div>
  );
}

// ─── عدّاد أرقام ────────────────────────────────────────

export function CountUp({
  value,
  duration = 900,
  className,
}: {
  value?: number;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduce = useReducedMotion() === true;
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (value === undefined) return;
    if (reduce) {
      setShown(value);
      return;
    }
    if (!inView) return;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setShown(Math.round(value * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, reduce, duration]);

  return (
    <span ref={ref} className={className} dir="ltr">
      {value === undefined ? "—" : shown}
    </span>
  );
}

// ─── انتقال بين الصفحات ─────────────────────────────────
// بيتحرك أفقي زي تبديل تابات التطبيق: الصفحة الجديدة تيجي من الناحية
// اللي فيها التاب الجديد، والقديمة تخرج للناحية التانية
// direction: 1 = الصفحة الجديدة على اليمين، -1 = على الشمال

export function PageFade({
  routeKey,
  direction = 1,
  children,
}: {
  routeKey: string;
  direction?: number;
  children: ReactNode;
}) {
  const ok = useMotionOk();
  // أول رسم (SSR) بدون إخفاء — المحتوى الثابت يظهر قبل تحميل الجافاسكريبت
  const [firstPaint, setFirstPaint] = useState(true);
  useEffect(() => {
    setFirstPaint(false);
  }, []);
  if (!ok) return <>{children}</>;
  return (
    <div style={{ perspective: 1600 }}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={routeKey}
          initial={firstPaint ? false : { opacity: 0, x: direction * 46, y: 18, z: -90, rotateY: direction * 7, scale: 0.975 }}
          animate={{ opacity: 1, x: 0, y: 0, z: 0, rotateY: 0, scale: 1 }}
          exit={{
            opacity: 0,
            x: direction * -34,
            y: -12,
            z: -70,
            rotateY: direction * -6,
            scale: 0.98,
            transition: { duration: 0.2, ease: EASE_SOFT },
          }}
          transition={{ duration: 0.42, ease: EASE_SOFT }}
          style={{ transformStyle: "preserve-3d", willChange: "transform, opacity" }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
