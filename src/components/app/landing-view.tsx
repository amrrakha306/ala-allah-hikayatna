"use client";

// ═══════════════════════════════════════════════════════
// الصفحة التعريفية العامة — هيرو 3D بسرد منتج حقيقي
// ماكيت شاشة الامتحان + إطار صورة المجموعة + أرقام + مميزات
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
  Sparkles,
  Quote,
  FolderOpen,
  Clock3,
  ListChecks,
  BadgeCheck,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/components/app/router";
import { APP_NAME } from "@/components/app/app-shell";
import { CountUp } from "@/components/app/motion";
import {
  Tilt3D,
  Marquee3D,
  Reveal3D,
  Polaroid,
  ExamWindowMock,
} from "@/components/app/three-d";
import { CATALOG_COUNTS, LATEST_EXAM, LATEST_LECTURE, LATEST_SUMMARY } from "@/data";

const FEATURES: {
  icon: LucideIcon;
  title: string;
  desc: string;
  span: string;
}[] = [
  {
    icon: FileQuestion,
    title: "امتحانات بالوقت",
    desc: "أسئلة اختيار من متعدد، صح/خطأ، ومقالي قصير. سؤال في كل شاشة ومؤقت بيتسلّم لوحده لما الوقت يخلص.",
    span: "sm:col-span-2 lg:col-span-4",
  },
  {
    icon: Video,
    title: "محاضرات منظمة",
    desc: "فيديوهات وملفات المحاضرات مقسمة بالمادة، وتتفرج عليها من التطبيق على طول.",
    span: "sm:col-span-1 lg:col-span-2",
  },
  {
    icon: FileText,
    title: "ملخصات PDF",
    desc: "ملخصات تقراها جوه التطبيق أو تحمّلها على موبايلك قبل الامتحان.",
    span: "sm:col-span-1 lg:col-span-2",
  },
  {
    icon: Trophy,
    title: "نتيجتك على طول",
    desc: "بعد التسليم تشوف درجتك ونسبتك، وتراجع كل سؤال: إجابتك، الصح، والشرح.",
    span: "sm:col-span-1 lg:col-span-2",
  },
  {
    icon: Timer,
    title: "محاولات محفوظة",
    desc: "لو قفلت الصفحة، ترجع تكمّل من نفس المكان. وعدد المحاولات محسوب بدقة.",
    span: "sm:col-span-1 lg:col-span-3",
  },
  {
    icon: Smartphone,
    title: "زي تطبيق على الموبايل",
    desc: "تضيفه على شاشة التليفون، يفتح ملء الشاشة بدون شريط المتصفح، وفيه وضع ليلي.",
    span: "sm:col-span-1 lg:col-span-3",
  },
];

const STEPS = [
  { icon: Sparkles, title: "اعمل حسابك", desc: "بالإيميل — دقيقة واحدة وتبدأ." },
  { icon: ListChecks, title: "اختار اللي محتاجه", desc: "امتحان، محاضرة، سكشن، أو ملخص للمادة." },
  { icon: Trophy, title: "ذاكر وشوف نتيجتك", desc: "امتحن نفسك، سلّم، وراجع إجاباتك." },
];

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

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 120, damping: 20, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 120, damping: 20, mass: 0.6 });
  const rotateY = useTransform(sx, [-0.5, 0.5], [-9, 9]);
  const rotateX = useTransform(sy, [-0.5, 0.5], [6, -6]);
  const frontX = useTransform(sx, [-0.5, 0.5], [16, -16]);
  const frontY = useTransform(sy, [-0.5, 0.5], [10, -10]);
  const backX = useTransform(sx, [-0.5, 0.5], [-10, 10]);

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
    },
    {
      label: "أحدث امتحان",
      hint: LATEST_EXAM?.title ?? "الامتحانات",
      href: LATEST_EXAM ? `/exam/${LATEST_EXAM.id}` : "/exams",
      icon: FileQuestion,
    },
    {
      label: "أحدث ملخص",
      hint: LATEST_SUMMARY?.title ?? "الملخصات",
      href: LATEST_SUMMARY ? `/summaries?open=${LATEST_SUMMARY.id}` : "/summaries",
      icon: FileText,
    },
    {
      label: "كل الملفات",
      hint: "حل شيتات وأسئلة سنين سابقة",
      href: "/files",
      icon: FolderOpen,
    },
  ];

  const stats = [
    { value: CATALOG_COUNTS.exams, label: "امتحان تفاعلي" },
    { value: CATALOG_COUNTS.lectures, label: "محاضرة منظمة" },
    { value: CATALOG_COUNTS.summaries, label: "ملخص PDF" },
    { value: CATALOG_COUNTS.files, label: "ملف إضافي" },
  ];

  const marqueeItems = [
    `${CATALOG_COUNTS.exams} امتحان بالوقت`,
    `${CATALOG_COUNTS.lectures} محاضرة`,
    `${CATALOG_COUNTS.summaries} ملخص PDF`,
    `${CATALOG_COUNTS.sections} سكشن`,
    `${CATALOG_COUNTS.files} ملف إضافي`,
    "مراجعة بعد التسليم",
    "يشتغل أوفلاين",
    "جامعة المنصورة",
  ];

  return (
    <div className="relative font-body-ar text-ink">
      <div className="mx-auto w-full max-w-[1200px] space-y-14 sm:space-y-20 md:space-y-28">
        {/* ═══════════ الهيرو ═══════════ */}
        <section
          ref={sceneRef}
          onMouseMove={handleMove}
          onMouseLeave={handleLeave}
          className="hero-stage rounded-[28px] px-5 pb-10 pt-10 sm:rounded-[36px] sm:px-8 sm:pb-12 sm:pt-14 md:px-12 md:pb-14 md:pt-16"
          aria-label="على الله حكايتنا"
        >
          <span aria-hidden className="hero-glow -top-24 end-[8%] h-72 w-72 bg-[#E2B574]/20" />
          <span aria-hidden className="hero-glow bottom-[-22%] start-[-6%] h-80 w-80 bg-[#8B7355]/30" />

          <div className="relative z-10 grid items-center gap-12 md:grid-cols-[1.02fr_0.98fr] md:gap-8">
            {/* النص */}
            <div className="space-y-6 text-center md:text-start">
              <span className="td-in inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 text-[11.5px] font-bold text-[#f7f2ea]/80">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#e2b574] opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#e2b574]" />
                </span>
                منصة طلبة نظم التغذية — جامعة المنصورة
              </span>

              <h1 className="font-display-ar text-[36px] font-bold leading-[1.14] tracking-tight text-[#fbf6ec] sm:text-[50px] lg:text-[64px]">
                <span className="td-in td-in-1 block">مذاكرة جماعية</span>
                <span className="td-in td-in-2 mt-1 block">
                  <span className="text-brand-gradient">على أصولها</span>
                </span>
              </h1>

              <p className="td-in td-in-3 mx-auto max-w-lg text-[15px] leading-relaxed text-[#f7f2ea]/72 md:mx-0 md:text-[17px]">
                امتحانات مؤقتة، محاضرات منظمة، وملخصات PDF — كل حاجة محتاجها للمادة في مكان واحد،
                على موبايلك وبراحتك.
              </p>

              <div className="td-in td-in-4 flex flex-col justify-center gap-3 pt-1 sm:flex-row md:justify-start">
                <Button
                  onClick={() => navigate("/login")}
                  className="group h-12 gap-2 rounded-2xl bg-[#f7f2ea] px-6 text-[15px] font-black text-[#1a1410] shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_14px_30px_-16px_rgba(0,0,0,0.8)] transition hover:bg-white"
                >
                  ادخل على التطبيق
                  <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
                </Button>
                <Button
                  onClick={() => navigate("/login?mode=register")}
                  variant="ghost"
                  className="h-12 rounded-2xl border border-white/18 bg-white/[0.04] px-6 text-[15px] font-bold text-[#f7f2ea] transition hover:border-white/30 hover:bg-white/[0.09] hover:text-white"
                >
                  اعمل حساب جديد
                </Button>
              </div>

              <div className="td-in td-in-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 pt-1 text-[11.5px] font-semibold text-[#f7f2ea]/55 md:justify-start">
                <span className="inline-flex items-center gap-1.5">
                  <BadgeCheck className="h-3.5 w-3.5 text-[#e2b574]" /> مجاني لأعضاء المجموعة
                </span>
                <span className="hidden h-3 w-px bg-white/15 sm:block" />
                <span className="inline-flex items-center gap-1.5">
                  <Smartphone className="h-3.5 w-3.5 text-[#e2b574]" /> يشتغل على الموبايل كتطبيق
                </span>
              </div>
            </div>

            {/* المشهد البصري 3D */}
            <div className="stage relative mx-auto w-full max-w-[430px]">
              <motion.div
                style={
                  reduce
                    ? undefined
                    : { rotateX, rotateY, x: frontX, y: frontY, transformStyle: "preserve-3d" }
                }
                className="relative mx-auto h-[340px] w-full max-w-[400px] sm:h-[400px]"
              >
                {/* حلقات وهالة خلف النافذة */}
                <span aria-hidden className="ring-soft ring-soft-gold absolute left-1/2 top-1/2 h-[112%] w-[112%] -translate-x-1/2 -translate-y-1/2" />
                <span aria-hidden className="ring-soft ring-soft-gold absolute left-1/2 top-1/2 h-[84%] w-[84%] -translate-x-1/2 -translate-y-1/2 opacity-60" />
                <span aria-hidden className="hero-glow left-1/2 top-1/2 h-60 w-60 -translate-x-1/2 -translate-y-1/2 bg-[#E2B574]/16" />

                {/* نافذة الامتحان */}
                <div className="absolute inset-x-[6%] top-[12%] [transform:rotateY(-7deg)_rotateX(3deg)] [transform-style:preserve-3d]">
                  <span aria-hidden className="pointer-events-none absolute inset-x-8 -bottom-5 h-10 rounded-full bg-black/70 blur-2xl" />
                  <ExamWindowMock />
                </div>

                {/* إطار صورة المجموعة */}
                <motion.div
                  style={reduce ? undefined : { x: backX }}
                  className="absolute bottom-[-2%] end-[-2%] z-20 w-[37%] max-w-[158px] -rotate-[6deg] sm:end-[-5%]"
                >
                  <Polaroid className="td-float-slow" />
                </motion.div>

                {/* شريحة أفضل نتيجة */}
                <motion.div
                  style={reduce ? undefined : { x: frontX, y: frontY }}
                  className="stat-chip absolute -start-2 -top-1 z-20 hidden items-center gap-2.5 px-3 py-2.5 sm:flex"
                >
                  <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#e2b574]/80 text-[11px] font-black text-[#e2b574] tabular-nums">
                    92
                  </span>
                  <span className="text-start">
                    <span className="block text-[10px] font-bold text-white/50">أفضل نتيجة</span>
                    <span className="block text-[11px] font-black text-white/90">امتحان التغذية</span>
                  </span>
                </motion.div>

              </motion.div>
            </div>
          </div>
        </section>

        {/* ═══════════ شريط متحرك ═══════════ */}
        <Marquee3D items={marqueeItems} className="rounded-2xl border border-border/70 bg-card/45 py-3.5 backdrop-blur" />

        {/* ═══════════ الأرقام ═══════════ */}
        <section aria-label="أرقام المنصة">
          <Reveal3D>
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[24px] border border-border bg-border/70 sm:grid-cols-4">
              {stats.map((item) => (
                <div key={item.label} className="flex flex-col items-center gap-1.5 bg-card px-4 py-6 text-center sm:py-7">
                  <p className="text-emboss font-display-ar text-3xl font-black leading-none text-ink-strong tabular-nums sm:text-4xl">
                    <CountUp value={item.value} />
                  </p>
                  <p className="text-[12px] font-bold text-muted-foreground">{item.label}</p>
                </div>
              ))}
            </div>
          </Reveal3D>
        </section>

        {/* ═══════════ اختصارات سريعة ═══════════ */}
        <section aria-label="اختصارات سريعة" className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="eyebrow">اختار بسرعة</p>
              <h2 className="font-display-ar text-2xl font-black text-ink-strong sm:text-[28px]">ابدأ من هنا</h2>
            </div>
            <span className="rule-gold mb-2 hidden flex-1 sm:block" aria-hidden />
          </div>
          <div className="stage-near grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            {shortcuts.map((shortcut, i) => {
              const Icon = shortcut.icon;
              return (
                <Reveal3D key={shortcut.label} delay={i * 60} className="h-full">
                  <Tilt3D className="h-full rounded-[20px]" max={4}>
                    <button
                      type="button"
                      onClick={() => navigate(shortcut.href)}
                      className="card-pro group flex h-full w-full flex-col items-start gap-4 rounded-[20px] p-4 text-start sm:p-5"
                    >
                      <span className="flex w-full items-center justify-between">
                        <span className="icon-tile">
                          <Icon style={{ width: 19, height: 19 }} />
                        </span>
                        <ArrowLeft className="h-4 w-4 -translate-x-1 text-muted-foreground/40 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:text-primary group-hover:opacity-100" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[14px] font-black text-ink-strong">{shortcut.label}</span>
                        <span className="mt-1 block truncate text-[11.5px] font-medium text-muted-foreground">
                          {shortcut.hint}
                        </span>
                      </span>
                    </button>
                  </Tilt3D>
                </Reveal3D>
              );
            })}
          </div>
        </section>

        {/* ═══════════ المميزات (Bento) ═══════════ */}
        <section className="space-y-8" aria-labelledby="features-title">
          <Reveal3D className="mx-auto max-w-2xl space-y-2.5 text-center">
            <p className="eyebrow">الإمكانيات</p>
            <h2 id="features-title" className="font-display-ar text-3xl font-black text-ink-strong md:text-[38px]">
              كل اللي محتاجه للمادة
            </h2>
            <p className="text-sm leading-relaxed text-ink-muted md:text-[15px]">
              أدوات مذاكرة مترابطة في تطبيق واحد — بدون تشتيت وبدون ملفات ضايعة.
            </p>
          </Reveal3D>

          <div className="stage-near grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            {/* كارت الامتحانات الكبير */}
            <Reveal3D className={FEATURES[0].span}>
              <article className="card-pro group relative h-full overflow-hidden p-6 sm:p-8">
                <div className="grid items-center gap-7 sm:grid-cols-[minmax(0,1fr)_210px]">
                  <div className="space-y-4">
                    <span className="icon-tile icon-tile-gold">
                      <FileQuestion style={{ width: 20, height: 20 }} />
                    </span>
                    <div className="space-y-2">
                      <h3 className="font-display-ar text-[22px] font-black text-ink-strong">
                        {FEATURES[0].title}
                      </h3>
                      <p className="text-sm leading-relaxed text-ink-muted">{FEATURES[0].desc}</p>
                    </div>
                    <ul className="space-y-1.5 text-[12.5px] font-bold text-ink">
                      <li className="flex items-center gap-2">
                        <span className="h-1 w-1 rounded-full bg-[#c9964f]" /> أنواع أسئلة متعددة ودرجات محسوبة
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="h-1 w-1 rounded-full bg-[#c9964f]" /> مراجعة كاملة بعد التسليم
                      </li>
                    </ul>
                  </div>

                  {/* معاينة سؤال على سطح فاتح */}
                  <div className="relative" aria-hidden>
                    <span className="absolute -inset-4 rounded-[26px] bg-[#c9964f]/10 blur-2xl" />
                    <div className="relative rounded-2xl border border-border bg-card p-4 shadow-[0_18px_36px_-24px_rgba(42,33,27,0.45)]">
                      <div className="flex items-center justify-between text-[10px] font-black">
                        <span className="text-[#9a611f] dark:text-[#e2b574]">سؤال 3 من 6</span>
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <Clock3 style={{ width: 11, height: 11 }} /> 09:42
                        </span>
                      </div>
                      <p className="mt-2.5 text-[12px] font-bold leading-relaxed text-ink-strong">
                        أي من الآتي يُعد من عوامل الأمن الغذائي؟
                      </p>
                      <div className="mt-3 space-y-1.5 text-[11px] font-semibold">
                        <div className="flex items-center gap-2 rounded-lg border border-primary/45 bg-primary/8 px-2.5 py-2 text-primary">
                          <span className="grid h-4.5 w-4.5 place-items-center rounded-md bg-primary text-[9px] font-black text-primary-foreground" style={{ width: 18, height: 18 }}>
                            أ
                          </span>
                          توفّر الغذاء الكافي
                        </div>
                        <div className="flex items-center gap-2 rounded-lg border border-border/80 px-2.5 py-2 text-muted-foreground">
                          <span className="grid place-items-center rounded-md bg-muted text-[9px] font-black" style={{ width: 18, height: 18 }}>
                            ب
                          </span>
                          ارتفاع الأسعار
                        </div>
                        <div className="flex items-center gap-2 rounded-lg border border-border/80 px-2.5 py-2 text-muted-foreground">
                          <span className="grid place-items-center rounded-md bg-muted text-[9px] font-black" style={{ width: 18, height: 18 }}>
                            ج
                          </span>
                          ضعف التخزين
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            </Reveal3D>

            {/* كارت صورة المجموعة */}
            <Reveal3D delay={80} className="sm:col-span-2 lg:col-span-2">
              <article className="card-pro group relative flex h-full min-h-[260px] flex-col items-center justify-center gap-4 overflow-hidden p-6 text-center">
                <span aria-hidden className="ring-soft ring-soft-gold -end-16 -top-16 h-48 w-48" />
                <span aria-hidden className="ring-soft -bottom-20 -start-14 h-44 w-44" />
                <Polaroid className="w-[128px] -rotate-[5deg] transition-transform duration-500 group-hover:-rotate-2 group-hover:scale-[1.03]" />
                <div className="space-y-1.5">
                  <p className="font-display-ar text-[18px] font-black leading-snug text-ink-strong">
                    قانون المجموعة رقم 1
                  </p>
                  <p className="text-[12px] font-semibold text-muted-foreground">
                    تسقط الدراسة… بس مش قبل الامتحان 😴
                  </p>
                </div>
              </article>
            </Reveal3D>

            {/* باقي المميزات */}
            {FEATURES.slice(1).map((feature, i) => {
              const Icon = feature.icon;
              return (
                <Reveal3D key={feature.title} delay={60 + (i % 3) * 60} className={feature.span}>
                  <article className="card-pro group flex h-full flex-col gap-4 p-5 sm:p-6">
                    <span className="icon-tile">
                      <Icon style={{ width: 19, height: 19 }} />
                    </span>
                    <div className="space-y-1.5">
                      <h3 className="font-display-ar text-[18px] font-black text-ink-strong">{feature.title}</h3>
                      <p className="text-[13px] leading-relaxed text-ink-muted">{feature.desc}</p>
                    </div>
                  </article>
                </Reveal3D>
              );
            })}
          </div>
        </section>

        {/* ═══════════ الخطوات ═══════════ */}
        <section className="space-y-8" aria-labelledby="steps-title">
          <Reveal3D className="mx-auto max-w-xl space-y-2.5 text-center">
            <p className="eyebrow">الخطوات</p>
            <h2 id="steps-title" className="font-display-ar text-3xl font-black text-ink-strong md:text-[38px]">
              بتشتغل إزاي؟
            </h2>
            <p className="text-sm text-ink-muted md:text-[15px]">تلات خطوات وتبدأ المذاكرة.</p>
          </Reveal3D>

          <div className="grid gap-8 md:grid-cols-3 md:gap-6">
            {STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <Reveal3D key={step.title} delay={i * 100}>
                  <div className="group relative border-t border-border pt-6">
                    <span
                      aria-hidden
                      className="absolute -top-[5px] start-0 h-2.5 w-2.5 rounded-full bg-[#c9964f] ring-4 ring-background"
                    />
                    <div className="flex items-center justify-between">
                      <span className="font-display-ar text-[13px] font-black tracking-widest text-[#b4762a] tabular-nums dark:text-[#e2b574]">
                        0{i + 1}
                      </span>
                      <span className="icon-tile h-10 w-10 rounded-xl">
                        <Icon style={{ width: 17, height: 17 }} />
                      </span>
                    </div>
                    <h3 className="mt-4 font-display-ar text-[20px] font-black text-ink-strong">{step.title}</h3>
                    <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-ink-muted">{step.desc}</p>
                  </div>
                </Reveal3D>
              );
            })}
          </div>
        </section>

        {/* ═══════════ آراء الطلبة ═══════════ */}
        <section className="space-y-8" aria-labelledby="quotes-title">
          <Reveal3D className="mx-auto max-w-xl space-y-2.5 text-center">
            <p className="eyebrow">آراء</p>
            <h2 id="quotes-title" className="font-display-ar text-3xl font-black text-ink-strong md:text-[38px]">
              الطلبة بيقولوا إيه؟
            </h2>
          </Reveal3D>

          <div className="stage-near grid gap-4 md:grid-cols-2">
            {QUOTES.map((quote, i) => (
              <Reveal3D key={quote.name} delay={i * 90} className="h-full">
                <Tilt3D className="h-full rounded-[20px]" max={3} glare={false}>
                  <figure className="card-pro flex h-full flex-col gap-5 p-6 sm:p-7">
                    <Quote aria-hidden style={{ width: 22, height: 22 }} className="text-[#c9964f]" />
                    <blockquote className="flex-1 text-[15px] leading-loose text-ink">
                      {quote.text}
                    </blockquote>
                    <figcaption className="flex items-center gap-2.5 text-[13px] font-bold text-ink-strong">
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-xs font-black text-primary">
                        {quote.name.charAt(0)}
                      </span>
                      {quote.name}
                      <span className="font-semibold text-muted-foreground">— {quote.meta}</span>
                    </figcaption>
                  </figure>
                </Tilt3D>
              </Reveal3D>
            ))}
          </div>
        </section>

        {/* ═══════════ دعوة أخيرة ═══════════ */}
        <section
          className="hero-stage rounded-[28px] px-6 py-12 text-center sm:rounded-[36px] md:px-12 md:py-16"
          aria-labelledby="cta-title"
        >
          <span aria-hidden className="hero-glow left-1/2 top-[-20%] h-72 w-72 -translate-x-1/2 bg-[#E2B574]/22" />
          <span aria-hidden className="ring-soft ring-soft-gold absolute -start-16 -top-16 h-56 w-56" />
          <span aria-hidden className="ring-soft ring-soft-gold absolute -bottom-20 -end-12 h-64 w-64" />
          <div className="relative z-10 mx-auto flex max-w-xl flex-col items-center space-y-4">
            <Polaroid className="w-[92px] -rotate-[4deg]" imgClassName="aspect-square w-full object-cover" />
            <h2 id="cta-title" className="font-display-ar text-3xl font-black leading-tight text-[#fbf6ec] md:text-[40px]">
              جاهز تذاكر معانا؟
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-[#f7f2ea]/70 md:text-[15px]">
              اعمل حسابك وابدأ أول امتحان — النتيجة والمراجعة على طول.
            </p>
            <div className="flex w-full flex-col justify-center gap-3 pt-2 sm:w-auto sm:flex-row">
              <Button
                onClick={() => navigate("/login?mode=register")}
                className="group h-12 gap-2 rounded-2xl bg-[#f7f2ea] px-6 text-[15px] font-black text-[#1a1410] shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_14px_30px_-16px_rgba(0,0,0,0.8)] transition hover:bg-white"
              >
                اعمل حساب جديد
                <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
              </Button>
              <Button
                onClick={() => navigate("/login")}
                variant="ghost"
                className="h-12 rounded-2xl border border-white/18 bg-white/[0.04] px-6 text-[15px] font-bold text-[#f7f2ea] transition hover:border-white/30 hover:bg-white/[0.09] hover:text-white"
              >
                عندي حساب — دخول
              </Button>
            </div>
            <p className="flex items-center gap-1.5 pt-1 text-[11.5px] font-semibold text-[#f7f2ea]/50">
              <BadgeCheck className="h-3.5 w-3.5 text-[#e2b574]" />
              دقيقة واحدة وتسجل — والباقي علينا
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
