"use client";

// ═══════════════════════════════════════════════════════
// أدوات 3D والموشن جرافيك المشتركة
// - Tilt3D: كارت بيميل مع الماوس ولمعة بتمشي عليه
// - SceneBackdrop: خلفية حية (جزيئات + شبكة أرضية + هالات)
// - FloatingShapes: مكعب وحلقة وكورة 3D بـ CSS
// - Marquee3D: شريط نصوص بيتحرك في حلقة
// - Reveal3D: ظهور عند الوصول للشاشة بدوران خفيف
// كلها بتحترم «تقليل الحركة» من إعدادات الجهاز
// ═══════════════════════════════════════════════════════

import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";

export const MASCOT_IMG = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/mascot.jpg?v=4`;

// ─── كارت بيميل مع الماوس ────────────────────────────────

export function Tilt3D({
  children,
  className = "",
  max = 9,
  glare = true,
  hoverScale = 1.015,
  onClick,
}: {
  children: ReactNode;
  className?: string;
  /** أقصى زاوية ميل بالدرجة */
  max?: number;
  glare?: boolean;
  hoverScale?: number;
  onClick?: () => void;
}) {
  const reduce = useReducedMotion() === true;
  const ref = useRef<HTMLDivElement>(null);
  const rx = useSpring(useMotionValue(0), { stiffness: 260, damping: 24, mass: 0.5 });
  const ry = useSpring(useMotionValue(0), { stiffness: 260, damping: 24, mass: 0.5 });
  const gx = useMotionValue(50);
  const gy = useMotionValue(50);
  const glareBg = useMotionTemplate`radial-gradient(340px circle at ${gx}% ${gy}%, rgba(255,255,255,0.26), transparent 64%)`;

  function handleMove(e: MouseEvent<HTMLDivElement>) {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ry.set(px * max * 2);
    rx.set(-py * max * 2);
    gx.set((px + 0.5) * 100);
    gy.set((py + 0.5) * 100);
  }

  function reset() {
    rx.set(0);
    ry.set(0);
    gx.set(50);
    gy.set(50);
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      onClick={onClick}
      whileHover={reduce ? undefined : { scale: hoverScale }}
      whileTap={reduce ? undefined : { scale: 0.987 }}
      style={
        reduce
          ? undefined
          : {
              rotateX: rx,
              rotateY: ry,
              transformPerspective: 1100,
              transformStyle: "preserve-3d",
            }
      }
      className={`tilt3d ${className}`}
    >
      {children}
      {glare && (
        <motion.span
          aria-hidden
          className="tilt3d-glare pointer-events-none absolute inset-0 z-30"
          style={{ background: glareBg }}
        />
      )}
    </motion.div>
  );
}

// ─── أرضية شبكة + جزيئات على Canvas ───────────────────────

export function SceneBackdrop({ tone = "auto" }: { tone?: "auto" | "light" }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let w = 0;
    let h = 0;

    type Dot = { x: number; y: number; z: number; r: number; vx: number; vy: number; tw: number; c: string };
    let dots: Dot[] = [];
    const palette = ["235,198,140", "180,118,42", "201,169,126", "255,228,186"];

    const rand = (i: number) => {
      const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
      return s - Math.floor(s);
    };

    function seed() {
      if (!cv || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      cv.width = Math.floor(w * dpr);
      cv.height = Math.floor(h * dpr);
      cv.style.width = `${w}px`;
      cv.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = w < 640 ? 22 : 46;
      dots = Array.from({ length: count }, (_, i) => ({
        x: rand(i + 1) * w,
        y: rand(i + 31) * h,
        z: 0.35 + rand(i + 7) * 0.65,
        r: 0.9 + rand(i + 13) * 2.2,
        vx: (rand(i + 19) - 0.5) * 0.22,
        vy: -(0.04 + rand(i + 23) * 0.28),
        tw: rand(i + 41) * Math.PI * 2,
        c: palette[i % palette.length],
      }));
    }

    function draw(now: number) {
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        if (!reduce) {
          d.x += d.vx * d.z;
          d.y += d.vy * d.z;
          if (d.y < -12) {
            d.y = h + 12;
            d.x = ((d.x * 7.13) % w + w) % w;
          }
          if (d.x < -12) d.x = w + 12;
          if (d.x > w + 12) d.x = -12;
        }
        const twinkle = 0.3 + 0.55 * Math.abs(Math.sin(now * 0.0007 + d.tw));
        const alpha = twinkle * (0.35 + d.z * 0.55);
        const radius = d.r * d.z;
        ctx.fillStyle = `rgba(${d.c},${alpha})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, radius, 0, Math.PI * 2);
        ctx.fill();
        // هالة صغيرة
        ctx.fillStyle = `rgba(${d.c},${alpha * 0.16})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, radius * 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduce) raf = requestAnimationFrame(draw);
    }

    seed();
    draw(0);

    const onResize = () => {
      seed();
      if (reduce) draw(0);
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <span
        className={`backdrop-orb -top-40 start-[-10%] h-[440px] w-[440px] ${
          tone === "light" ? "bg-[#E2B36E]/20" : "bg-[#D9A35E]/20 dark:bg-[#B4762A]/22"
        }`}
      />
      <span
        className={`backdrop-orb bottom-[-18%] end-[-12%] h-[520px] w-[520px] [animation-delay:-8s] ${
          tone === "light" ? "bg-[#C9A97E]/20" : "bg-[#8B7355]/24 dark:bg-[#6B5642]/30"
        }`}
      />
      <span className="backdrop-floor" />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-60 dark:opacity-90" />
    </div>
  );
}

// ─── أشكال 3D مزخرفة ─────────────────────────────────────

export function Cube3D({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden className={`shape-cube ${className}`}>
      <span className="cube-face cube-front" />
      <span className="cube-face cube-back" />
      <span className="cube-face cube-right" />
      <span className="cube-face cube-left" />
      <span className="cube-face cube-top" />
      <span className="cube-face cube-bottom" />
    </span>
  );
}

/** حلقة 3D — الحجم من className (h-/w-) */
export function Ring3D({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return <span aria-hidden className={`shape-ring ${className}`} style={style} />;
}

export function Orb3D({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return <span aria-hidden className={`shape-orb ${className}`} style={style} />;
}

/** مدار فيه نقط مضيئة بيلف حوالين المركز */
export function OrbitDots({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden className={`orbit ${className}`}>
      <span className="orbit-dot" style={{ ["--a" as string]: "0deg", ["--r" as string]: "46%" }} />
      <span className="orbit-dot" style={{ ["--a" as string]: "140deg", ["--r" as string]: "48%", width: 6, height: 6 }} />
      <span className="orbit-dot" style={{ ["--a" as string]: "250deg", ["--r" as string]: "44%", width: 7, height: 7 }} />
    </span>
  );
}

// ─── شريط متحرك ──────────────────────────────────────────

export function Marquee3D({ items, className = "" }: { items: string[]; className?: string }) {
  const reduce = useReducedMotion() === true;
  // 3 نسخ متطابقة → الإزاحة بمقدار الثلث تخلّي اللوب ما يتقطعش
  const row = [...items, ...items, ...items];
  return (
    <div className={`marquee-mask overflow-hidden ${className}`} aria-hidden>
      <div className="marquee-track" style={reduce ? { animation: "none" } : undefined} dir="ltr">
        {row.map((text, i) => (
          <span key={i} className="marquee-chip">
            <span className="h-1.5 w-1.5 rounded-full bg-[#B4762A] dark:bg-[#EBC68C]" />
            {text}
          </span>
        ))}
      </div>
    </div>
  );
}

// ─── ظهور عند الوصول للشاشة ──────────────────────────────

export function Reveal3D({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion() === true;
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduce) {
      el.classList.add("is-in");
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            el.classList.add("is-in");
            io.unobserve(el);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduce]);

  return (
    <div ref={ref} className={`td-reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}
