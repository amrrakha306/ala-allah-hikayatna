"use client";

// ═══════════════════════════════════════════════════════
// الصفحة التعريفية العامة — مسرح 3D كامل
// هيرو بعمق حقيقي + صورة المجموعة (القطة) + أشكال طايرة
// + شريط متحرك + اختصارات + أرقام + مميزات + خطوات + آراء
// ═══════════════════════════════════════════════════════

import { useRef, type MouseEvent } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import {
  ArrowLeft,
  FileQuestion,
  Video,
  FileText,
  Timer,
  Trophy,
  Smartphone,
  UserPlus,
  MousePointerClick,
  Sparkles,
  Quote,
  FolderOpen,
  Clock3,
  ListChecks,
  Layers,
  BadgeCheck,
  Flame,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/components/app/router";
import { APP_NAME } from "@/components/app/app-shell";
import { CountUp } from "@/components/app/motion";
import {
  Tilt3D,
  Cube3D,
  Ring3D,
  Orb3D,
  OrbitDots,
  Marquee3D,
  Reveal3D,
  MASCOT_IMG,
} from "@/components/app/three-d";
import { CATALOG_COUNTS, LATEST_EXAM, LATEST_LECTURE, LATEST_SUMMARY } from "@/data";

const FEATURES: {
  icon: LucideIcon;
  title: string;
  desc: string;
  tone: "green" | "brown" | "gold";
}[] = [
  {
    icon: FileQuestion,
    title: "امتحانات بالوقت",
    desc: "أسئلة اختيار وصح/خطأ ومقالي قصير، سؤال في كل شاشة، ومؤقت بيتسلم لوحده لما الوقت يخلص.",
    tone: "green",
  },
  {
    icon: Video,
    title: "محاضرات منظمة",
    desc: "فيديوهات وملفات المحاضرات مقسمة بالمادة، وتتفرج عليها من التطبيق على طول.",
    tone: "brown",
  },
  {
    icon: FileText,
    title: "ملخصات PDF",
    desc: "ملخصات تقراها جوه التطبيق أو تحمّلها على موبايلك قبل الامتحان.",
    tone: "gold",
  },
  {
    icon: Trophy,
    title: "نتيجتك على طول",
    desc: "بعد التسليم تشوف درجتك ونسبتك، وتراجع كل سؤال: إجابتك، الصح، والشرح.",
    tone: "gold",
  },
  {
    icon: Timer,
    title: "محاولات محفوظة",
    desc: "لو قفلت الصفحة، ترجع تكمّل من نفس المكان. وعدد المحاولات محسوب من السيرفر.",
    tone: "green",
  },
  {
    icon: Smartphone,
    title: "زي تطبيق على الموبايل",
    desc: "تضيفه على شاشة التليفون، يفتح ملء الشاشة بدون شريط المتصفح، وفيه وضع ليلي.",
    tone: "brown",
  },
];

const STEPS = [
  { icon: UserPlus, title: "اعمل حسابك", desc: "بالإيميل — دقيقة واحدة." },
  { icon: MousePointerClick, title: "اختار اللي محتاجه", desc: "امتحان، محاضرة، أو ملخص للمادة." },
  { icon: Sparkles, title: "ذاكر وشوف نتيجتك", desc: "امتحن نفسك، سلّم، وراجع إجاباتك." },
];

const TONES = {
  green: "bg-[#4C7A3F]/14 text-[#3E6B35] dark:bg-[#7FB08C]/18 dark:text-[#A8CDB2]",
  brown: "bg-[#6B5642]/14 text-[#6B5642] dark:bg-[#C9A97E]/18 dark:text-[#DCC19A]",
  gold: "bg-[#B4762A]/16 text-[#9A611F] dark:bg-[#D9A35E]/18 dark:text-[#EBC68C]",
};

const TONE_CYCLE = ["brown", "green", "gold"] as const;

const QUOTES = [
  {
    text: "الامتحان بالوقت خلاني أعرف مستواي بجد، والمراجعة بعد التسليم هي اللي علمتني.",
    name: "سارة",
    meta: "سنة تانية",
  },
  {
    text: "بقيت أذاكر من الملخصات على الموبايل بدل ما أدور على الملفات في الجروب.",
    name: "أحمد",
    meta: "سنة تالتة",
  },
];

export function LandingView() {
  const { navigate } = useRouter();
  const reduce = useReducedMotion() === true;
  const sceneRef = useRef<HTMLElement>(null);

  // بارالاكس: المشهد بيميل مع حركة الماوس
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 130, damping: 18, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 130, damping: 18, mass: 0.6 });
  const rotateY = useTransform(sx, [-0.5, 0.5], [-14, 14]);
  const rotateX = useTransform(sy, [-0.5, 0.5], [9, -9]);
  const shiftX = useTransform(sx, [-0.5, 0.5], [22, -22]);
  const shiftY = useTransform(sy, [-0.5, 0.5], [14, -14]);
  const backX = useTransform(sx, [-0.5, 0.5], [-12, 12]);

  function handleMove(e: MouseEvent<HTMLElement>) {
    if (reduce || !sceneRef.current) return;
    const r = sceneRef.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  }

  function handleLeave() {
    mx.set(0);
    my.set(0);
  }

  const shortcuts = [
    {
      label: "أحدث محاضرة",
      hint: LATEST_LECTURE?.title ?? "المحاضرات",
      href: LATEST_LECTURE ? `/lectures?open=${LATEST_LECTURE.id}` : "/lectures",
      icon: Video,
      dz: "group-hover:[transform:translateZ(26px)]",
    },
    {
      label: "أحدث امتحان",
      hint: LATEST_EXAM?.title ?? "الامتحانات",
      href: LATEST_EXAM ? `/exam/${LATEST_EXAM.id}` : "/exams",
      icon: FileQuestion,
      dz: "group-hover:[transform:translateZ(26px)]",
    },
    {
      label: "أحدث ملخص",
      hint: LATEST_SUMMARY?.title ?? "الملخصات",
      href: LATEST_SUMMARY ? `/summaries?open=${LATEST_SUMMARY.id}` : "/summaries",
      icon: FileText,
      dz: "group-hover:[transform:translateZ(26px)]",
    },
    {
      label: "كل الملفات",
      hint: "حل شيتات وأسئلة سنين سابقة",
      href: "/files",
      icon: FolderOpen,
      dz: "group-hover:[transform:translateZ(26px)]",
    },
  ];

  const stats = [
    { value: CATALOG_COUNTS.exams, label: "امتحان تفاعلي", icon: FileQuestion },
    { value: CATALOG_COUNTS.lectures, label: "محاضرة منظمة", icon: Layers },
    { value: CATALOG_COUNTS.summaries, label: "ملخص PDF", icon: FileText },
    { value: CATALOG_COUNTS.files, label: "ملف إضافي", icon: FolderOpen },
  ];

  const marqueeItems = [
    `${CATALOG_COUNTS.exams} امتحان بالوقت`,
    `${CATALOG_COUNTS.lectures} محاضرة منظمة`,
    `${CATALOG_COUNTS.summaries} ملخص PDF`,
    `${CATALOG_COUNTS.sections} سكشن`,
    `${CATALOG_COUNTS.files} ملف إضافي`,
    "أسئلة السنين السابقة",
    "مراجعة بعد التسليم",
    "يشتغل على الموبايل كتطبيق",
  ];

  return (
    <div className="relative font-body-ar text-ink">
      <div className="mx-auto w-full max-w-[1200px] space-y-16 md:space-y-24">
        {/* ═══════════ الهيرو 3D ═══════════ */}
        <section
          ref={sceneRef}
          onMouseMove={handleMove}
          onMouseLeave={handleLeave}
          className="hero-3d rounded-[2.5rem] border border-white/10 px-5 pb-8 pt-10 sm:px-8 sm:pt-12 md:px-12 md:pb-12 md:pt-16"
          aria-label="على الله حكايتنا"
        >
          {/* أرضية الشبكة 3D */}
          <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[inherit]">
            <span className="stage-floor" />
            <span className="animate-drift absolute -top-16 start-0 h-64 w-64 rounded-full bg-[#EBC68C]/20 blur-3xl" />
            <span className="animate-drift-slow absolute bottom-0 end-0 h-72 w-72 rounded-full bg-[#B4762A]/25 blur-3xl" />
            {/* أشكال 3D مزخرفة */}
            <Cube3D className="absolute end-[6%] top-[9%] opacity-70 [--cube:44px] sm:[--cube:60px]" />
            <Ring3D className="absolute bottom-[14%] start-[3%] h-24 w-24 opacity-60 sm:h-36 sm:w-36" />
            <Orb3D className="absolute start-[8%] top-[12%] h-8 w-8 opacity-80 sm:h-12 sm:w-12" />
            <Orb3D className="absolute end-[38%] top-[2%] h-4 w-4 opacity-70" />
            <Cube3D className="absolute bottom-[10%] end-[8%] opacity-50 [--cube:28px]" />
          </div>

          <div className="relative z-10 grid items-center gap-12 md:grid-cols-[1.02fr_0.98fr] md:gap-8">
            {/* ─── النص ─── */}
            <div className="space-y-6 text-center md:text-start">
              <span className="td-in inline-flex items-center gap-2 rounded-full border border-[#EBC68C]/30 bg-white/[0.06] px-3.5 py-1.5 text-xs font-bold text-[#F7F2EA]/85 backdrop-blur">
                <Sparkles className="h-3.5 w-3.5 animate-bob text-[#EBC68C]" />
                مجموعة {APP_NAME}
              </span>

              <h1 className="font-display-ar text-[34px] font-bold leading-[1.16] text-[#FBF6EC] sm:text-[46px] lg:text-[64px]">
                <span className="td-in td-in-1 block">مذاكرة جماعية</span>
                <span className="td-in td-in-2 relative mt-1 inline-block">
                  <span className="text-brand-gradient text-extrude inline-block">على أصولها</span>
                  <motion.span
                    aria-hidden
                    initial={false}
                    animate={reduce ? undefined : { x: [0, 10, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute -bottom-2 start-0 h-[6px] w-2/3 rounded-full bg-gradient-to-l from-[#EBC68C]/80 via-[#EBC68C]/30 to-transparent"
                  />
                </span>
              </h1>

              <p className="td-in td-in-3 mx-auto max-w-xl text-base leading-relaxed text-[#F7F2EA]/80 md:mx-0 md:text-lg">
                امتحانات مؤقتة، محاضرات منظمة، وملخصات PDF — كل حاجة محتاجها للمادة في مكان واحد.
              </p>

              <div className="td-in td-in-4 flex flex-col justify-center gap-3 pt-1 sm:flex-row md:justify-start">
                <Button
                  onClick={() => navigate("/login")}
                  className="btn-3d-gold h-14 gap-2 rounded-2xl px-7 text-base font-black"
                >
                  ادخل على التطبيق
                  <ArrowLeft className="h-5 w-5 transition-transform duration-300 group-hover:-translate-x-1" />
                </Button>
                <Button
                  onClick={() => navigate("/login?mode=register")}
                  variant="ghost"
                  className="btn-3d-ghost h-14 rounded-2xl px-7 text-base font-bold"
                >
                  اعمل حساب جديد
                </Button>
              </div>

              <div className="td-in td-in-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-semibold text-[#F7F2EA]/70 md:justify-start">
                <span className="inline-flex items-center gap-1.5">
                  <BadgeCheck className="h-4 w-4 text-[#EBC68C]" /> مجاني لأعضاء المجموعة
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Smartphone className="h-4 w-4 text-[#EBC68C]" /> يشتغل على الموبايل كتطبيق
                </span>
              </div>
            </div>

            {/* ─── المشهد البصري 3D ─── */}
            <div className="stage relative mx-auto w-full max-w-[340px] sm:max-w-[400px]" style={{ perspective: 1200 }}>
              <motion.div
                style={
                  reduce
                    ? undefined
                    : { rotateX, rotateY, x: shiftX, y: shiftY, transformStyle: "preserve-3d" }
                }
                className="relative aspect-square w-full"
              >
                {/* حلقات ومدارات ورا الكارت */}
                <div aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center" style={{ transform: "translateZ(-70px)" }}>
                  <span className="absolute h-[92%] w-[92%] rounded-full border border-[#EBC68C]/20" />
                  <Ring3D className="absolute h-[104%] w-[104%] opacity-70" />
                  <Ring3D className="absolute h-[80%] w-[80%] opacity-40 [animation-duration:18s]" />
                  <OrbitDots />
                  <motion.span
                    style={reduce ? undefined : { x: backX }}
                    className="absolute -start-6 top-[10%]"
                  >
                    <Cube3D className="opacity-80 [--cube:40px] sm:[--cube:54px]" />
                  </motion.span>
                  <motion.span style={reduce ? undefined : { x: shiftX }} className="absolute -end-4 bottom-[8%]">
                    <Orb3D className="h-10 w-10 sm:h-14 sm:w-14" />
                  </motion.span>
                </div>

                {/* إطار صورة المجموعة — القطة بتاعة «تسقط الدراسة» */}
                <div className="mascot-frame absolute inset-x-[9%] top-[6%] bottom-[10%]" style={{ transformStyle: "preserve-3d" }}>
                  <div className="card-3d card-3d-ring relative h-full w-full rounded-[2.2rem] p-2.5 sm:p-3">
                    <div className="relative h-full w-full overflow-hidden rounded-[1.75rem] bg-[#3b2c1e]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={MASCOT_IMG}
                        alt="قطة المجموعة شايلة لافتة «تسقط الدراسة»"
                        width={469}
                        height={469}
                        draggable={false}
                        className="h-full w-full select-none object-cover"
                      />
                      <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120c08]/85 via-transparent to-transparent" />
                      <span aria-hidden className="mascot-shine" />
                      <div className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-2 rounded-2xl border border-white/15 bg-[#1a120c]/70 px-3 py-2 text-start backdrop-blur-md">
                        <div className="min-w-0">
                          <p className="truncate text-[11px] font-black text-[#FBF3E4]">تسقط الدراسة 😴</p>
                          <p className="truncate text-[10px] font-semibold text-[#EBC68C]/85">والمذاكرة علينا 📚</p>
                        </div>
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#EBC68C] text-[#2a1c0e] shadow-[0_3px_0_#8f5f28]">
                          <Flame className="h-4 w-4" />
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* شرائح طايرة بعمق */}
                <div className="chip-3d start-0 top-[3%] z-30 hidden sm:inline-flex" style={{ animationDelay: "-1.2s" }}>
                  <Clock3 style={{ width: 14, height: 14 }} className="text-[#EBC68C]" />
                  امتحانات بالوقت
                </div>
                <div className="chip-3d end-0 top-[46%] z-30 inline-flex" style={{ animationDelay: "-2.6s" }}>
                  <ListChecks style={{ width: 14, height: 14 }} className="text-[#EBC68C]" />
                  {CATALOG_COUNTS.exams} امتحانات
                </div>
                <div className="chip-3d bottom-[10%] start-0 z-30 inline-flex" style={{ animationDelay: "-4s" }}>
                  <FileText style={{ width: 14, height: 14 }} className="text-[#EBC68C]" />
                  ملخصات PDF
                </div>

                {/* لمعة أرضية تحت الكارت */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-x-[14%] bottom-[-2%] h-8 rounded-full bg-black/60 blur-2xl"
                  style={{ transform: "translateZ(-40px)" }}
                />
              </motion.div>
            </div>
          </div>

          {/* تلميح السكرول */}
          <div className="relative z-10 mt-8 hidden justify-center md:flex">
            <span className="scroll-cue">
              <span />
              انزل شوف الباقي
            </span>
          </div>
        </section>

        {/* ═══════════ شريط متحرك ═══════════ */}
        <Marquee3D items={marqueeItems} className="marquee-band !py-4" />

        {/* ═══════════ اختصارات سريعة ═══════════ */}
        <section aria-label="اختصارات سريعة" className="stage-near grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {shortcuts.map((shortcut, i) => {
            const Icon = shortcut.icon;
            return (
              <Reveal3D key={shortcut.label} delay={i * 70} className="h-full">
                <Tilt3D className="h-full rounded-2xl" max={10}>
                  <button
                    type="button"
                    onClick={() => navigate(shortcut.href)}
                    className="card-3d group flex h-full w-full items-center gap-3 rounded-2xl p-3.5 text-start sm:flex-col sm:items-start sm:gap-4 sm:p-5"
                  >
                    <span className={`icon-3d h-12 w-12 shrink-0 transition-transform duration-300 ${shortcut.dz}`}>
                      <Icon className="h-5.5 w-5.5" style={{ width: 22, height: 22 }} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="block text-sm font-black text-ink-strong sm:text-[15px]">{shortcut.label}</span>
                        <span className="hidden h-7 w-7 rotate-45 items-center justify-center rounded-lg bg-[#B4762A]/12 text-[#9A611F] transition-all duration-300 group-hover:rotate-0 group-hover:bg-primary group-hover:text-primary-foreground sm:inline-flex dark:text-[#EBC68C]">
                          <ArrowLeft className="h-3.5 w-3.5 -rotate-45 transition-transform duration-300 group-hover:rotate-0" />
                        </span>
                      </span>
                      <span className="mt-1 block truncate text-[11px] font-medium text-muted-foreground">
                        {shortcut.hint}
                      </span>
                    </span>
                  </button>
                </Tilt3D>
              </Reveal3D>
            );
          })}
        </section>

        {/* ═══════════ أرقام المنصة ═══════════ */}
        <section aria-label="أرقام المنصة" className="stage-near">
          <Reveal3D>
            <div className="card-3d relative overflow-hidden rounded-[2rem] p-4 sm:p-6">
              <div aria-hidden className="pointer-events-none absolute -top-24 start-1/4 h-52 w-52 rounded-full bg-[#B4762A]/12 blur-3xl" />
              <div className="relative grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                {stats.map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={item.label}
                      whileHover={reduce ? undefined : { y: -5, scale: 1.02 }}
                      transition={{ type: "spring", stiffness: 320, damping: 20 }}
                      className="group relative flex flex-col items-center gap-2 rounded-2xl border border-border/70 bg-card/70 px-3 py-5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_18px_30px_-24px_rgba(42,33,27,0.5)] dark:bg-card/50 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_18px_30px_-20px_rgba(0,0,0,0.8)]"
                      style={{ animationDelay: `${i * 150}ms` }}
                    >
                      <span className={`icon-3d h-11 w-11 ${i === 1 || i === 3 ? "icon-3d-gold" : ""}`}>
                        <Icon style={{ width: 20, height: 20 }} />
                      </span>
                      <p className="text-emboss font-display-ar text-3xl font-black leading-none text-ink-strong tabular-nums">
                        <CountUp value={item.value} />
                      </p>
                      <p className="text-xs font-bold text-muted-foreground">{item.label}</p>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </Reveal3D>
        </section>

        {/* ═══════════ المميزات ═══════════ */}
        <section className="space-y-8" aria-labelledby="features-title">
          <Reveal3D className="space-y-2 text-center">
            <p className="eyebrow inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> المميزات
            </p>
            <h2
              id="features-title"
              className="text-emboss font-display-ar text-3xl font-bold text-ink-strong md:text-4xl"
            >
              إيه اللي هتلاقيه جوه؟
            </h2>
            <p className="text-sm text-ink-muted md:text-base">
              كل أدوات المذاكرة في تطبيق واحد، بدون تشتيت
            </p>
          </Reveal3D>

          <div className="stage-near grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature, i) => {
              const Icon = feature.icon;
              const tone = TONE_CYCLE[i % TONE_CYCLE.length];
              return (
                <Reveal3D key={feature.title} delay={(i % 3) * 90} className="h-full">
                  <Tilt3D className="h-full rounded-[24px]" max={8}>
                    <article className="card-3d group relative flex h-full items-start gap-4 overflow-hidden rounded-[24px] p-5 sm:block sm:p-6">
                      <span
                        aria-hidden
                        className="pointer-events-none absolute -end-4 -top-6 font-display-ar text-[92px] font-black leading-none text-primary/[0.06] transition-transform duration-500 group-hover:-translate-y-2 group-hover:scale-110 dark:text-white/[0.05]"
                      >
                        0{i + 1}
                      </span>
                      <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-l from-transparent via-[#B4762A]/50 to-transparent" />
                      <span
                        className={`icon-3d relative h-12 w-12 shrink-0 transition-transform duration-300 group-hover:[transform:translateZ(34px)_rotate(-6deg)_scale(1.08)] sm:mb-5 sm:h-14 sm:w-14 ${TONES[tone]}`}
                      >
                        <Icon style={{ width: 24, height: 24 }} />
                      </span>
                      <div className="relative min-w-0">
                        <h3 className="font-display-ar text-lg font-bold text-ink-strong sm:text-[21px]">
                          {feature.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                          {feature.desc}
                        </p>
                      </div>
                    </article>
                  </Tilt3D>
                </Reveal3D>
              );
            })}
          </div>
        </section>

        {/* ═══════════ الخطوات ═══════════ */}
        <section className="space-y-8" aria-labelledby="steps-title">
          <Reveal3D className="space-y-2 text-center">
            <p className="eyebrow">الخطوات</p>
            <h2
              id="steps-title"
              className="text-emboss font-display-ar text-3xl font-bold text-ink-strong md:text-4xl"
            >
              بتشتغل إزاي؟
            </h2>
            <p className="text-sm text-ink-muted md:text-base">تلات خطوات وتبدأ</p>
          </Reveal3D>

          <div className="stage-near relative grid gap-5 md:grid-cols-3">
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-[16%] top-[62px] hidden border-t-2 border-dashed border-[#B4762A]/35 md:block"
            />
            {STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <Reveal3D key={step.title} delay={i * 120} className="relative h-full">
                  <Tilt3D className="h-full rounded-[24px]" max={7}>
                    <div className="card-3d group relative h-full rounded-[24px] p-6 pt-14 text-center">
                      <span className="absolute -top-6 left-1/2 grid h-20 w-20 -translate-x-1/2 place-items-center">
                        <span className="absolute inset-0 rounded-full bg-gradient-to-b from-[#ffe9c4] to-[#d9a35e] shadow-[0_5px_0_#8f5f28,0_20px_34px_-14px_rgba(42,33,27,0.6)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-6 dark:from-[#ffe9c4] dark:to-[#c88f44]" />
                        <span className="absolute inset-1.5 rounded-full border border-white/50" />
                        <Icon className="relative h-8 w-8 text-[#3a2510]" />
                      </span>
                      <p className="text-xs font-black tracking-wide text-[#9A611F] dark:text-[#EBC68C]">
                        الخطوة {i + 1}
                      </p>
                      <h3 className="mt-1.5 font-display-ar text-[21px] font-bold text-ink-strong">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-ink-muted">{step.desc}</p>
                    </div>
                  </Tilt3D>
                </Reveal3D>
              );
            })}
          </div>
        </section>

        {/* ═══════════ آراء الطلبة ═══════════ */}
        <section className="space-y-8" aria-labelledby="quotes-title">
          <Reveal3D className="space-y-2 text-center">
            <p className="eyebrow">آراء</p>
            <h2
              id="quotes-title"
              className="text-emboss font-display-ar text-3xl font-bold text-ink-strong md:text-4xl"
            >
              الطلبة بيقولوا إيه؟
            </h2>
          </Reveal3D>

          <div className="stage-near grid gap-4 md:grid-cols-2">
            {QUOTES.map((quote, i) => (
              <Reveal3D key={quote.name} delay={i * 110} className="h-full">
                <Tilt3D className="h-full rounded-[24px]" max={7}>
                  <figure className="card-3d relative h-full rounded-[24px] p-6">
                    <span className="icon-3d icon-3d-gold absolute -top-4 start-6 h-10 w-10 rounded-2xl">
                      <Quote className="h-4.5 w-4.5" style={{ width: 18, height: 18 }} />
                    </span>
                    <blockquote className="mt-4 text-base leading-relaxed text-ink">
                      {quote.text}
                    </blockquote>
                    <figcaption className="mt-5 flex items-center gap-2 text-sm font-bold text-ink-strong">
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-xs font-black text-primary">
                        {quote.name.charAt(0)}
                      </span>
                      {quote.name}
                      <span className="font-medium text-ink-muted">{quote.meta}</span>
                    </figcaption>
                  </figure>
                </Tilt3D>
              </Reveal3D>
            ))}
          </div>
        </section>

        {/* ═══════════ دعوة أخيرة 3D ═══════════ */}
        <section className="hero-3d rounded-[2.5rem] border border-white/10 px-6 py-12 text-center md:px-12 md:py-16" aria-labelledby="cta-title">
          <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[inherit]">
            <span className="stage-floor" />
            <Ring3D className="absolute -start-10 -top-10 h-44 w-44 opacity-50" />
            <Ring3D className="absolute -bottom-14 -end-8 h-52 w-52 opacity-40 [animation-duration:18s]" />
            <Orb3D className="absolute end-[14%] top-8 h-9 w-9 opacity-80" />
            <Cube3D className="absolute bottom-8 start-[12%] opacity-55 [--cube:36px]" />
          </div>
          <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center space-y-3">
            <span className="mascot-frame card-3d card-3d-ring !rounded-full !p-1.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={MASCOT_IMG}
                alt=""
                width={469}
                height={469}
                draggable={false}
                className="h-20 w-20 rounded-full object-cover sm:h-24 sm:w-24"
              />
            </span>
            <h2 id="cta-title" className="text-extrude font-display-ar text-3xl font-bold text-[#FBF6EC] md:text-4xl">
              جاهز تذاكر معانا؟
            </h2>
            <p className="text-sm leading-relaxed text-[#F7F2EA]/80 md:text-base">
              اعمل حسابك وابدأ أول امتحان — النتيجة والمراجعة على طول.
            </p>
            <div className="flex w-full flex-col justify-center gap-3 pt-3 sm:w-auto sm:flex-row">
              <Button
                onClick={() => navigate("/login?mode=register")}
                className="btn-3d-gold h-14 rounded-2xl px-7 text-base font-black"
              >
                اعمل حساب جديد
              </Button>
              <Button
                onClick={() => navigate("/login")}
                variant="ghost"
                className="btn-3d-ghost h-14 rounded-2xl px-7 text-base font-bold"
              >
                عندي حساب — دخول
              </Button>
            </div>
            <p className="pt-1 text-xs font-semibold text-[#F7F2EA]/65">
              <Clock3 className="me-1 inline h-3.5 w-3.5 text-[#EBC68C]" style={{ width: 14, height: 14 }} />
              دقيقة واحدة وتسجل — والباقي علينا
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
