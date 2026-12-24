"use client";

// ═══════════════════════════════════════════════════════
// الصفحة التعريفية العامة — تظهر لأي حد قبل تسجيل الدخول
// تصميم منتج حديث: هيرو + أرقام + مميزات + خطوات + آراء + دعوة
// ═══════════════════════════════════════════════════════

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useInView, useReducedMotion } from "framer-motion";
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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/components/app/router";
import { APP_NAME } from "@/components/app/app-shell";
import { Float, EASE_SOFT } from "@/components/app/motion";
import { LATEST_EXAM, LATEST_LECTURE, LATEST_SUMMARY } from "@/data";

const FEATURES = [
  {
    icon: FileQuestion,
    title: "امتحانات بالوقت",
    desc: "أسئلة اختيار وصح/خطأ ومقالي قصير، سؤال في كل شاشة، ومؤقت بيتسلم لوحده لما الوقت يخلص.",
    tone: "green" as const,
  },
  {
    icon: Video,
    title: "محاضرات منظمة",
    desc: "فيديوهات وملفات المحاضرات مقسمة بالمادة، وتتفرج عليها من التطبيق على طول.",
    tone: "brown" as const,
  },
  {
    icon: FileText,
    title: "ملخصات PDF",
    desc: "ملخصات تقراها جوه التطبيق أو تحمّلها على موبايلك قبل الامتحان.",
    tone: "gold" as const,
  },
  {
    icon: Trophy,
    title: "نتيجتك على طول",
    desc: "بعد التسليم تشوف درجتك ونسبتك، وتراجع كل سؤال: إجابتك، الصح، والشرح.",
    tone: "gold" as const,
  },
  {
    icon: Timer,
    title: "محاولات محفوظة",
    desc: "لو قفلت الصفحة، ترجع تكمّل من نفس المكان. وعدد المحاولات محسوب من السيرفر.",
    tone: "green" as const,
  },
  {
    icon: Smartphone,
    title: "زي تطبيق على الموبايل",
    desc: "تضيفه على شاشة التليفون، يفتح ملء الشاشة بدون شريط المتصفح، وفيه وضع ليلي.",
    tone: "brown" as const,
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

interface PublicStats {
  exams: number;
  lectures: number;
  students: number;
}

/** رقم بيعد تصاعديًا أول ما يدخل الشاشة — مرة واحدة */
function CountUp({ value, reduce }: { value?: number; reduce: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (value === undefined) return;
    if (reduce) {
      setShown(value);
      return;
    }
    if (!inView) return;

    const duration = 900;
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
  }, [inView, value, reduce]);

  return <span ref={ref}>{value === undefined ? "—" : shown}</span>;
}

export function LandingView() {
  const { navigate } = useRouter();
  const reduce = useReducedMotion() === true;
  const [stats, setStats] = useState<PublicStats | null>(null);
  // أول رسم (SSR) بيظهر المحتوى على طول بدون إخفاء حركي
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  const hidden = reduce || !mounted;

  useEffect(() => {
    let cancelled = false;
    // النسخة الثابتة بدون API — بنعرض الجملة البديلة
    if (process.env.NEXT_PUBLIC_DEMO === "1") return;
    fetch("/api/public/stats", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled && d) setStats(d);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const numbers = [
    { value: stats?.exams, label: "امتحان" },
    { value: stats?.lectures, label: "محاضرة" },
    { value: stats?.students, label: "طالب" },
  ];

  // أرقام صغيرة مش بتضيف قيمة — بنعرض جملة بدالها
  const showNumbers = Boolean(stats && stats.exams + stats.lectures + stats.students > 3);

  // شريط اختصار تحت الهيرو مباشرة — لينك مباشر لكل حاجة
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

  return (
    <div className="font-body-ar text-ink">
      <div className="mx-auto w-full max-w-[1200px] space-y-14 md:space-y-24">
        {/* ═══ الهيرو ═══ */}
        <section className="brand-panel relative rounded-[2rem] border border-white/10 px-5 py-8 shadow-[0_40px_90px_-60px_rgba(26,20,17,0.9)] sm:px-8 sm:py-10 md:px-12 md:py-14">
          <div className="relative grid items-center gap-10 md:grid-cols-2 md:gap-12">
          {/* هالات دافئة بتتحرك ورا المحتوى */}
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
            <span className="animate-drift absolute -top-10 start-0 h-52 w-52 rounded-full bg-[#EBC68C]/20 blur-3xl" />
            <span className="animate-drift-slow absolute bottom-0 end-0 h-64 w-64 rounded-full bg-[#B4762A]/22 blur-3xl" />
          </div>
          <motion.div
            initial={hidden ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="space-y-6"
          >
            <motion.span
              initial={hidden ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE_SOFT }}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-bold text-on-panel/80 backdrop-blur"
            >
              <Sparkles className="h-3.5 w-3.5 animate-bob text-[#EBC68C]" />
              مجموعة {APP_NAME}
            </motion.span>

            <motion.h1
              initial={hidden ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: EASE_SOFT }}
              className="font-display-ar text-[32px] font-bold leading-[1.18] text-on-panel-strong sm:text-[40px] lg:text-[58px]"
            >
              مذاكرة جماعية{" "}
              <span className="relative inline-block text-brand-gradient">
                على أصولها
                <motion.span
                  aria-hidden
                  initial={hidden ? false : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.7, delay: 0.45, ease: EASE_SOFT }}
                  className="absolute inset-x-0 -bottom-1 block h-[6px] origin-right rounded-full bg-gradient-to-l from-[#EBC68C]/70 via-[#EBC68C]/30 to-transparent"
                />
              </span>
            </motion.h1>

            <p className="max-w-xl text-base leading-relaxed text-on-panel/80 md:text-lg">
              امتحانات مؤقتة، محاضرات منظمة، وملخصات PDF — كل حاجة محتاجها للمادة في مكان واحد.
            </p>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row">
              <Button
                onClick={() => navigate("/login")}
                className="btn-cream h-12 gap-2 rounded-xl px-6 text-base font-bold transition hover:scale-[1.02]"
              >
                ادخل على التطبيق <ArrowLeft className="h-5 w-5" />
              </Button>
              <Button
                onClick={() => navigate("/login?mode=register")}
                variant="outline"
                className="h-12 rounded-xl border-white/25 bg-white/5 px-6 text-base font-bold text-on-panel transition hover:bg-white/10 hover:text-white"
              >
                اعمل حساب جديد
              </Button>
            </div>

            <p className="text-xs font-medium text-on-panel/65">
              مجاني لأعضاء المجموعة • يشتغل على الموبايل كتطبيق
            </p>
          </motion.div>

          {/* موك أب موبايل */}
          <motion.div
            initial={hidden ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1, ease: "easeOut" }}
            className="relative mx-auto w-full max-w-[300px]"
          >
            <div
              className="absolute inset-x-6 bottom-0 top-10 rounded-[3rem] bg-[#EBC68C]/25 blur-2xl"
              aria-hidden
            />
            <Float amount={10} duration={6}>
              <motion.div
                whileHover={{ rotate: -1.5, scale: 1.01 }}
                transition={{ type: "spring", stiffness: 260, damping: 22 }}
                className="relative h-[460px] overflow-hidden rounded-[2.5rem] border-[10px] border-[#100C09] bg-[#100C09] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.85)] ring-1 ring-white/10 sm:h-[560px]"
              >
                <Image
                  src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/app-preview.png`}
                  alt="شاشة الامتحانات داخل التطبيق"
                  width={390}
                  height={844}
                  priority
                  className="h-full w-full object-cover object-top"
                />
                {/* لمعة بتعدّي على الشاشة كل فترة */}
                <span
                  aria-hidden
                  className="animate-shine-slow pointer-events-none absolute inset-y-0 -start-1/3 w-1/3 skew-x-12 bg-gradient-to-l from-transparent via-white/15 to-transparent"
                />
                {/* تلاشي سفلي يخلي الشاشة تدوب في الخلفية بدل الفراغ الأبيض */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#100C09] via-[#100C09]/70 to-transparent"
                />
              </motion.div>
            </Float>
          </motion.div>
          </div>
        </section>

        {/* ═══ اختصارات سريعة تحت الهيرو ═══ */}
        <section aria-label="اختصارات سريعة" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {shortcuts.map((shortcut) => {
            const Icon = shortcut.icon;
            return (
              <button
                key={shortcut.label}
                type="button"
                onClick={() => navigate(shortcut.href)}
                className="surface surface-hover group flex items-center gap-3 rounded-2xl p-3.5 text-start transition-colors hover:border-primary/30"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/[0.09] text-primary ring-1 ring-primary/10 transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-black text-ink-strong">{shortcut.label}</span>
                  <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                    {shortcut.hint}
                  </span>
                </span>
              </button>
            );
          })}
        </section>

        {/* ═══ شريط الأرقام / جملة بديلة ═══ */}
        {showNumbers ? (
          <section
            aria-label="أرقام المنصة"
            className="animate-pop surface grid grid-cols-3 divide-x divide-border rounded-2xl py-6 text-center"
          >
            {numbers.map((item) => (
              <motion.div
                key={item.label}
                className="px-2"
                whileHover={{ y: -3 }}
                transition={{ type: "spring", stiffness: 320, damping: 20 }}
              >
                <p className="font-display-ar text-2xl font-bold text-ink-strong md:text-3xl">
                  <CountUp value={item.value} reduce={reduce} />
                </p>
                <p className="mt-1 text-xs font-medium text-ink-muted md:text-sm">{item.label}</p>
              </motion.div>
            ))}
          </section>
        ) : (
          <section className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-l from-primary/[0.09] via-card/70 to-card/60 px-6 py-7 text-center">
            <span
              aria-hidden
              className="animate-drift pointer-events-none absolute -top-16 start-1/4 h-40 w-40 rounded-full bg-[#B4762A]/12 blur-3xl"
            />
            <p className="relative font-display-ar text-lg font-bold text-ink-strong md:text-xl">
              منصة المجموعة — كل الامتحانات والمحاضرات في مكان واحد
            </p>
          </section>
        )}

        {/* ═══ المميزات ═══ */}
        <section className="space-y-8" aria-labelledby="features-title">
          <div className="space-y-2 text-center">
            <p className="eyebrow">المميزات</p>
            <h2
              id="features-title"
              className="font-display-ar text-2xl font-bold text-ink-strong md:text-3xl"
            >
              إيه اللي هتلاقيه جوه؟
            </h2>
            <p className="text-sm text-ink-muted md:text-base">
              كل أدوات المذاكرة في تطبيق واحد، بدون تشتيت
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature, i) => {
              const Icon = feature.icon;
              const tone = TONE_CYCLE[i % TONE_CYCLE.length];
              return (
                <motion.article
                  key={feature.title}
                  initial={hidden ? false : { opacity: 0, y: 14 }}
                  whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.2, delay: i * 0.08, ease: "easeOut" }}
                  whileHover={reduce ? undefined : { y: -5, rotate: -0.4 }}
                  className="surface surface-hover shine group relative flex items-start gap-3.5 overflow-hidden rounded-2xl p-4 transition-colors duration-300 hover:border-primary/30 sm:block sm:p-6"
                >
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-primary/[0.07] to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ring-1 ring-inset ring-black/[0.04] transition-transform duration-300 group-hover:scale-110 sm:mb-4 sm:h-12 sm:w-12 ${TONES[tone]}`}
                  >
                    <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-ink-strong sm:text-[20px]">
                      {feature.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink-muted sm:mt-2">
                      {feature.desc}
                    </p>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </section>

        {/* ═══ الخطوات ═══ */}
        <section className="space-y-8" aria-labelledby="steps-title">
          <div className="space-y-2 text-center">
            <p className="eyebrow">الخطوات</p>
            <h2
              id="steps-title"
              className="font-display-ar text-2xl font-bold text-ink-strong md:text-3xl"
            >
              بتشتغل إزاي؟
            </h2>
            <p className="text-sm text-ink-muted md:text-base">تلات خطوات وتبدأ</p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <div key={step.title} className="h-full">
                  <motion.div
                    initial={hidden ? false : { opacity: 0, y: 18 }}
                    whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    whileHover={reduce ? undefined : { y: -5 }}
                    transition={{ type: "spring", stiffness: 300, damping: 22 }}
                    className="surface surface-hover h-full rounded-2xl p-6 text-center hover:border-primary/30"
                  >
                    <motion.span
                      className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6B5642] to-[#B4762A] text-white shadow-md transition-transform duration-300"
                      whileHover={reduce ? undefined : { rotate: -10, scale: 1.08 }}
                    >
                      <Icon className="h-6 w-6" />
                    </motion.span>
                    <p className="text-xs font-bold text-ink-muted">الخطوة {i + 1}</p>
                    <h3 className="mt-1 text-[20px] font-semibold text-ink-strong">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">{step.desc}</p>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ═══ آراء الطلبة ═══ */}
        <section className="space-y-8" aria-labelledby="quotes-title">
          <div className="space-y-2 text-center">
            <p className="eyebrow">آراء</p>
            <h2
              id="quotes-title"
              className="font-display-ar text-2xl font-bold text-ink-strong md:text-3xl"
            >
              الطلبة بيقولوا إيه؟
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {QUOTES.map((quote) => (
              <motion.figure
                key={quote.name}
                initial={hidden ? false : { opacity: 0, y: 14 }}
                whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.2, delay: QUOTES.indexOf(quote) * 0.08, ease: "easeOut" }}
                whileHover={reduce ? undefined : { y: -4, rotate: 0.3 }}
                className="surface surface-hover rounded-2xl p-6"
              >
                <Quote className="h-6 w-6 text-primary/50" aria-hidden />
                <blockquote className="mt-3 text-base leading-relaxed text-ink">
                  {quote.text}
                </blockquote>
                <figcaption className="mt-4 text-sm font-bold text-ink-strong">
                  {quote.name}
                  <span className="ms-2 font-medium text-ink-muted">{quote.meta}</span>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        </section>

        {/* ═══ دعوة أخيرة ═══ */}
        <section className="brand-panel relative rounded-[2rem] border border-white/10 px-6 py-10 text-center md:px-10 md:py-14">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-[2rem] shadow-[inset_0_1px_0_rgba(247,242,234,0.18)]"
          />
          <h2 className="relative font-display-ar text-2xl font-bold text-on-panel-strong md:text-3xl">جاهز تذاكر معانا؟</h2>
          <p className="relative mx-auto mt-2 max-w-xl text-sm leading-relaxed text-on-panel/80 md:text-base">
            اعمل حسابك وابدأ أول امتحان — النتيجة والمراجعة على طول.
          </p>
          <div className="relative mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Button
              onClick={() => navigate("/login?mode=register")}
              className="btn-cream h-12 rounded-xl px-6 text-base font-bold"
            >
              اعمل حساب جديد
            </Button>
            <Button
              onClick={() => navigate("/login")}
              variant="outline"
              className="h-12 rounded-xl border-white/25 bg-transparent px-6 text-base font-bold text-on-panel transition hover:bg-white/10 hover:text-white"
            >
              عندي حساب — دخول
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
