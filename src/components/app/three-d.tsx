"use client";

// ═══════════════════════════════════════════════════════
// أدوات 3D والموشن المشتركة
// - Tilt3D: ميل هادي مع الماوس + لمعة خفيفة
// - SceneBackdrop: خلفية حية (جزيئات ذهبية + هالات دافية)
// - Marquee3D: شريط نصوص متحرك في حلقة
// - Reveal3D: ظهور عند الوصول للشاشة
// - Polaroid / AppWindowPreview: عناصر المشهد في الهيرو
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
import { Check, Clock3 } from "lucide-react";

export const MASCOT_IMG = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/mascot.jpg?v=5`;

// ─── كارت بيميل بهدوء مع الماوس ──────────────────────────

export function Tilt3D({
  children,
  className = "",
  max = 5,
  glare = true,
  hoverScale = 1.008,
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
  const rx = useSpring(useMotionValue(0), { stiffness: 200, damping: 26, mass: 0.6 });
  const ry = useSpring(useMotionValue(0), { stiffness: 200, damping: 26, mass: 0.6 });
  const gx = useMotionValue(50);
  const gy = useMotionValue(50);
  const glareBg = useMotionTemplate`radial-gradient(320px circle at ${gx}% ${gy}%, rgba(255,255,255,0.2), transparent 62%)`;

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
      whileTap={reduce || !onClick ? undefined : { scale: 0.992 }}
      style={
        reduce
          ? undefined
          : {
              rotateX: rx,
              rotateY: ry,
              transformPerspective: 1200,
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

// ─── خلفية الموقع: جزيئات هادية + هالات ───────────────────

export function SceneBackdrop() {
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
    const palette = ["226,181,116", "190,150,100", "201,169,126"];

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
      const count = w < 640 ? 14 : 30;
      dots = Array.from({ length: count }, (_, i) => ({
        x: rand(i + 1) * w,
        y: rand(i + 31) * h,
        z: 0.3 + rand(i + 7) * 0.7,
        r: 0.7 + rand(i + 13) * 1.5,
        vx: (rand(i + 19) - 0.5) * 0.12,
        vy: -(0.03 + rand(i + 23) * 0.16),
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
        const twinkle = 0.25 + 0.5 * Math.abs(Math.sin(now * 0.0006 + d.tw));
        const alpha = twinkle * (0.35 + d.z * 0.5);
        const radius = d.r * d.z;
        ctx.fillStyle = `rgba(${d.c},${alpha})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(${d.c},${alpha * 0.14})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, radius * 3.6, 0, Math.PI * 2);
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
      <span className="backdrop-orb -top-48 start-[-12%] h-[520px] w-[520px] bg-[#E2B574]/16 dark:bg-[#C9964F]/14" />
      <span className="backdrop-orb bottom-[-22%] end-[-12%] h-[560px] w-[560px] bg-[#8B7355]/14 [animation-delay:-10s] dark:bg-[#6B5642]/22" />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-45 dark:opacity-70" />
    </div>
  );
}

// ─── شريط متحرك ──────────────────────────────────────────

export function Marquee3D({ items, className = "" }: { items: string[]; className?: string }) {
  const reduce = useReducedMotion() === true;
  const row = [...items, ...items, ...items];
  return (
    <div className={`marquee-mask overflow-hidden ${className}`} aria-hidden>
      <div className="marquee-track" style={reduce ? { animation: "none" } : undefined} dir="ltr">
        {row.map((text, i) => (
          <span key={i} className="marquee-item">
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
      { threshold: 0.1, rootMargin: "0px 0px -5% 0px" }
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

// ─── إطار صورة المجموعة ──────────────────────────────────

export function Polaroid({
  className = "",
  caption = "تسقط الدراسة 😴",
  sub = "والمذاكرة علينا",
  imgClassName = "aspect-square w-full object-cover",
}: {
  className?: string;
  caption?: string;
  sub?: string;
  imgClassName?: string;
}) {
  return (
    <div className={`polaroid ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={MASCOT_IMG}
        alt="قطة المجموعة شايلة لافتة «تسقط الدراسة»"
        width={469}
        height={469}
        draggable={false}
        className={`select-none ${imgClassName}`}
      />
      <div className="flex items-center justify-between gap-2 px-1.5 pb-0.5 pt-2.5 text-start">
        <div className="min-w-0">
          <p className="truncate text-[11px] font-black leading-tight text-[#241c16]">{caption}</p>
          <p className="truncate text-[10px] font-semibold leading-tight text-[#8b7355]">{sub}</p>
        </div>
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#c9964f]" />
      </div>
    </div>
  );
}

// ─── ماكيت شاشة الامتحان (للـ hero) ──────────────────────

const MOCK_OPTIONS = [
  { letter: "أ", text: "توفّر الغذاء الكافي لكل فرد" },
  { letter: "ب", text: "ارتفاع أسعار السوق المحلي" },
  { letter: "ج", text: "ضعف التخزين والنقل" },
];

export function ExamWindowMock({ className = "" }: { className?: string }) {
  return (
    <div className={`app-window ${className}`} aria-hidden>
      <div className="app-window-bar">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="win-dots">
            <i />
            <i />
            <i />
          </span>
          <span className="truncate text-[11px] font-bold text-[#f7f2ea]/70">امتحان تجريبي</span>
        </div>
        <span className="flex shrink-0 items-center gap-1 rounded-lg bg-[#e2b574]/12 px-2 py-1 text-[10.5px] font-black text-[#e2b574] tabular-nums">
          <Clock3 style={{ width: 11, height: 11 }} /> 09:42
        </span>
      </div>
      <div className="app-window-body space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-black text-[#e2b574]">سؤال 3 من 6</span>
          <span className="text-[10px] font-bold text-[#f7f2ea]/45">10 درجات</span>
        </div>
        <p className="text-[13px] font-bold leading-relaxed text-[#fbf6ec]">
          أي من الآتي يُعد من العوامل الأساسية للأمن الغذائي؟
        </p>
        <div className="space-y-2">
          {MOCK_OPTIONS.map((opt, i) => (
            <div key={opt.letter} className={`opt-row ${i === 0 ? "is-on" : ""}`}>
              <span className="opt-letter">{opt.letter}</span>
              <span className="min-w-0 flex-1 truncate">{opt.text}</span>
              {i === 0 && <Check style={{ width: 14, height: 14 }} className="text-[#e2b574]" />}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-3 pt-1">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/8">
            <div className="h-full w-1/2 rounded-full bg-gradient-to-l from-[#e2b574] to-[#b98a4d]" />
          </div>
          <span className="text-[10px] font-black text-[#f7f2ea]/55 tabular-nums">50%</span>
        </div>
      </div>
    </div>
  );
}
