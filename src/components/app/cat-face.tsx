"use client";

// ═══════════════════════════════════════════════════════
// قطة صفحة الدخول — SVG، ستة أشكال:
// (1) رأس وأذنين  (2) عينين  (3) أنف وفم  (4) شعيرات
// (5) كف شمال بإصبعين  (6) كف يمين بإصبعين
// الحالات: idle / covering / wrong / happy — الحركة transform بـ framer-motion
// ═══════════════════════════════════════════════════════

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

export type CatMood = "idle" | "covering" | "wrong" | "happy";

const INK = "#2A211B";
const FUR = "#FBF6EE";
const NOSE = "#B9856A";
const EAR_INNER = "#D9B79A";
const PAD = "#E7BFA8";

// موضع كل كف وهو ساكن تحت الرأس
const PAW_REST_Y = 150;
const PAW_UP = -62;

export function CatFace({ state, className = "" }: { state: CatMood; className?: string }) {
  const reduce = useReducedMotion();
  const covering = state === "covering";
  const wrong = state === "wrong";
  const happy = state === "happy";

  // رمشة قصيرة بعد ما تسيب خانة الباسورد
  const [blink, setBlink] = useState(false);
  useEffect(() => {
    if (covering || reduce) return;
    setBlink(true);
    const t = setTimeout(() => setBlink(false), 220);
    return () => clearTimeout(t);
  }, [covering, reduce]);

  const move = reduce ? { duration: 0 } : { duration: 0.3, ease: "easeOut" as const };
  const eyesHidden = covering;
  const eyesSquint = blink && !covering;

  return (
    <div className={`relative ${className}`} aria-hidden>
      <svg viewBox="0 0 220 180" className="h-full w-full overflow-visible">
        {/* هالة دافئة */}
        <ellipse cx="110" cy="98" rx="88" ry="74" fill="#6B5642" opacity="0.08" />

        <motion.g
          style={{ transformOrigin: "110px 96px" }}
          animate={wrong && !reduce ? { rotate: [0, -4, 4, -3, 3, 0] } : { rotate: 0 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        >
          {/* (1) الأذنين + الرأس */}
          <path d="M52 60 L61 14 L96 42 Z" fill={INK} />
          <path d="M168 60 L159 14 L124 42 Z" fill={INK} />
          <path d="M64 51 L69 27 L86 42 Z" fill={EAR_INNER} />
          <path d="M156 51 L151 27 L134 42 Z" fill={EAR_INNER} />
          <ellipse cx="110" cy="96" rx="68" ry="56" fill={FUR} stroke={INK} strokeWidth="4" />

          {/* بقعة غامقة على الجنب زي القطة الأصلية */}
          <path d="M150 44 C172 52 178 74 170 92 C158 84 150 66 150 44 Z" fill={INK} opacity="0.9" />

          {/* (2) العينين — بتختفي لما الكفوف تغطي */}
          <motion.g
            animate={{ scaleY: eyesHidden ? 0.06 : eyesSquint ? 0.2 : 1, opacity: eyesHidden ? 0 : 1 }}
            style={{ transformOrigin: "110px 88px" }}
            transition={reduce ? { duration: 0 } : { duration: 0.22, ease: "easeOut" }}
          >
            <ellipse cx="84" cy="88" rx="7.5" ry="9.5" fill="#1A1310" />
            <ellipse cx="136" cy="88" rx="7.5" ry="9.5" fill="#1A1310" />
            <circle cx="86.6" cy="84.4" r="2.2" fill="#fff" opacity="0.92" />
            <circle cx="138.6" cy="84.4" r="2.2" fill="#fff" opacity="0.92" />
          </motion.g>

          {/* (3) الأنف والفم */}
          <path d="M104 105 L116 105 L110 112 Z" fill={NOSE} />
          <motion.path
            d={happy ? "M95 119 Q110 135 125 119" : "M98 121 Q110 129 122 121"}
            fill="none"
            stroke={INK}
            strokeWidth="3"
            strokeLinecap="round"
            animate={{ opacity: wrong ? 0 : 1 }}
            transition={{ duration: reduce ? 0 : 0.2 }}
          />
          <motion.path
            d="M98 130 Q110 119 122 130"
            fill="none"
            stroke={INK}
            strokeWidth="3"
            strokeLinecap="round"
            animate={{ opacity: wrong ? 1 : 0 }}
            transition={{ duration: reduce ? 0 : 0.2 }}
          />

          {/* (4) الشعيرات */}
          <g stroke={INK} strokeWidth="2" strokeLinecap="round" opacity="0.5">
            <line x1="40" y1="99" x2="61" y2="97" />
            <line x1="40" y1="112" x2="61" y2="107" />
            <line x1="180" y1="99" x2="159" y2="97" />
            <line x1="180" y1="112" x2="159" y2="107" />
          </g>

          {/* (5) الكف الشمال — بيطلع يقف على العين في 300ms */}
          <motion.g
            animate={{ x: covering ? 10 : 0, y: covering ? PAW_UP : 0 }}
            transition={move}
          >
            <g transform={`translate(74 ${PAW_REST_Y})`}>
              <ellipse cx="0" cy="0" rx="21" ry="18" fill={FUR} stroke={INK} strokeWidth="3.5" />
              <ellipse cx="-9" cy="-13" rx="5.5" ry="7" fill={FUR} stroke={INK} strokeWidth="2.6" />
              <ellipse cx="0" cy="-16" rx="5.8" ry="7.4" fill={FUR} stroke={INK} strokeWidth="2.6" />
              <ellipse cx="9" cy="-13" rx="5.5" ry="7" fill={FUR} stroke={INK} strokeWidth="2.6" />
              <ellipse cx="0" cy="4" rx="8" ry="6" fill={PAD} opacity="0.9" />
            </g>
          </motion.g>

          {/* (6) الكف اليمين */}
          <motion.g
            animate={{ x: covering ? -10 : 0, y: covering ? PAW_UP : 0 }}
            transition={move}
          >
            <g transform={`translate(146 ${PAW_REST_Y})`}>
              <ellipse cx="0" cy="0" rx="21" ry="18" fill={FUR} stroke={INK} strokeWidth="3.5" />
              <ellipse cx="-9" cy="-13" rx="5.5" ry="7" fill={FUR} stroke={INK} strokeWidth="2.6" />
              <ellipse cx="0" cy="-16" rx="5.8" ry="7.4" fill={FUR} stroke={INK} strokeWidth="2.6" />
              <ellipse cx="9" cy="-13" rx="5.5" ry="7" fill={FUR} stroke={INK} strokeWidth="2.6" />
              <ellipse cx="0" cy="4" rx="8" ry="6" fill={PAD} opacity="0.9" />
            </g>
          </motion.g>
        </motion.g>
      </svg>

      {/* قلوب صغيرة عند النجاح */}
      {happy && !reduce && (
        <div className="pointer-events-none absolute inset-x-0 -top-2 flex justify-center gap-6">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="text-lg"
              initial={{ opacity: 0, y: 6, scale: 0.6 }}
              animate={{ opacity: [0, 1, 0], y: -34 - i * 6, scale: [0.6, 1, 0.9] }}
              transition={{ duration: 1.1, delay: i * 0.12, ease: "easeOut" }}
            >
              {i === 1 ? "💛" : "🤎"}
            </motion.span>
          ))}
        </div>
      )}
    </div>
  );
}
