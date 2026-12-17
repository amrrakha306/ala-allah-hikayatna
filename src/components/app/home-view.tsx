"use client";

// ═══════════════════════════════════════════════════════
// الصفحة الرئيسية (بعد الدخول)
// هيرو مضغوط + شريط أرقام + شبكة أقسام فيها كارت مميز
// القطة هنا SVG حاد (مش الصورة) عشان تبان كعلامة براند
// ═══════════════════════════════════════════════════════

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  FileQuestion,
  Video,
  ClipboardList,
  FolderOpen,
  FileText,
  ChevronLeft,
  Sparkles,
  LogIn,
  Trophy,
  ArrowLeft,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/components/app/router";
import { useAuth } from "@/components/app/providers";
import { APP_NAME } from "@/components/app/app-shell";
import { CatFace } from "@/components/app/cat-face";
import { CountUp, Float, StaggerGroup, StaggerItem, EASE_SOFT } from "@/components/app/motion";

interface Section {
  key: string;
  title: string;
  desc: string;
  short: string;
  icon: LucideIcon;
}

const SECTIONS: Section[] = [
  {
    key: "exams",
    title: "الامتحانات",
    desc: "امتحن نفسك بالوقت وشوف نتيجتك فورًا مع المراجعة والشرح",
    short: "امتحان بالوقت ومراجعة فورية",
    icon: FileQuestion,
  },
  {
    key: "lectures",
    title: "المحاضرات",
    desc: "ملفات المحاضرات وفيديوهات الشرح — في مكان واحد",
    short: "ملفات وفيديوهات",
    icon: Video,
  },
  {
    key: "sections",
    title: "السكاشن",
    desc: "ملفات السكاشن وفيديوهات شرحها",
    short: "ملفات وفيديوهات",
    icon: ClipboardList,
  },
  {
    key: "files",
    title: "ملفات إضافية",
    desc: "حل الشيتات وأسئلة السنين السابقة",
    short: "شيتات وأسئلة سنين",
    icon: FolderOpen,
  },
  {
    key: "summaries",
    title: "الملخصات",
    desc: "ملخصات PDF تقدر تقراها من التطبيق أو تحملها على طول",
    short: "ملخصات PDF",
    icon: FileText,
  },
];

interface PublicStats {
  exams: number;
  lectures: number;
  students: number;
}

async function fetchStats(): Promise<PublicStats | null> {
  const res = await fetch("/api/public/stats", { cache: "no-store" });
  return res.ok ? res.json() : null;
}

export function HomeView() {
  const { navigate } = useRouter();
  const { user } = useAuth();
  const { data: stats } = useQuery({ queryKey: ["public-stats"], queryFn: fetchStats });

  const numbers = [
    { value: stats?.exams, label: "امتحان", icon: FileQuestion },
    { value: stats?.lectures, label: "محاضرة", icon: Video },
    { value: stats?.students, label: "طالب", icon: Trophy },
  ];
  const showNumbers = Boolean(stats && stats.exams + stats.lectures + stats.students > 3);
  const firstName = user?.name.split(" ")[0] ?? "";

  const featured = SECTIONS[0];
  const rest = SECTIONS.slice(1);
  const FeaturedIcon = featured.icon;

  return (
    <div className="space-y-7 sm:space-y-9">
      {/* ═══ لوحة الترحيب ═══ */}
      <section className="brand-panel relative rounded-[26px] border border-white/10 shadow-[0_30px_70px_-52px_rgba(26,20,17,0.9)] sm:rounded-[30px]">
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
          <span className="animate-drift absolute -top-24 end-8 h-52 w-52 rounded-full bg-[#B4762A]/16 blur-3xl" />
          <span className="animate-drift-slow absolute -bottom-28 start-0 h-60 w-60 rounded-full bg-[#6B5642]/18 blur-3xl" />
        </div>

        <div className="relative grid items-center gap-6 p-5 sm:p-8 md:grid-cols-[minmax(0,1fr)_260px] md:gap-8 md:p-10">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_SOFT }}
            className="order-2 space-y-4 text-center md:order-1 md:text-start"
          >
            <span className="inline-flex items-center gap-1.5 self-center rounded-full border border-gold/25 bg-gold/10 px-3 py-1 text-[11px] font-bold text-gold md:self-start">
              <Sparkles className="h-3.5 w-3.5" />
              نظم تغذية — جامعة المنصورة
            </span>

            <div className="space-y-2.5">
              <h1 className="text-[28px] font-black leading-[1.2] tracking-tight text-on-panel-strong sm:text-[34px] lg:text-[42px]">
                {APP_NAME}
              </h1>
              <p className="mx-auto max-w-md text-sm leading-relaxed text-on-panel/80 sm:text-[15px] md:mx-0">
                امتحانات، محاضرات، ملخصات — مذاكرة جماعية على أصولها.
              </p>
            </div>

            {user && (
              <p className="text-[13px] font-semibold text-on-panel-muted">
                أهلًا يا {firstName} 👋 يلا نذاكر!
              </p>
            )}

            <div className="flex flex-wrap justify-center gap-2.5 pt-0.5 md:justify-start">
              {user ? (
                <>
                  <Button
                    onClick={() => navigate("/exams")}
                    className="btn-cream h-11 gap-2 rounded-xl px-5 text-sm font-black"
                  >
                    ابدأ امتحان
                    <ArrowLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    onClick={() => navigate("/my-results")}
                    variant="outline"
                    className="h-11 gap-2 rounded-xl border-white/20 bg-white/[0.06] px-5 text-sm font-bold text-on-panel hover:border-white/35 hover:bg-white/10 hover:text-white"
                  >
                    <Trophy className="h-4 w-4 text-gold" />
                    نتايجي
                  </Button>
                </>
              ) : (
                <Button
                  onClick={() => navigate("/login")}
                  className="btn-cream h-11 gap-2 rounded-xl px-5 text-sm font-black"
                >
                  <LogIn className="h-4 w-4" /> ابدأ معانا — سجل دخول
                </Button>
              )}
            </div>
          </motion.div>

          {/* القطة — SVG حاد بدل الصورة */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: EASE_SOFT }}
            className="order-1 flex justify-center md:order-2"
          >
            <Float amount={6} duration={5.5}>
              <div className="relative grid place-items-center">
                <span
                  aria-hidden
                  className="absolute h-[150px] w-[150px] rounded-full border border-white/12 sm:h-[210px] sm:w-[210px]"
                />
                {/* موشن جرافيك: حلقة ذهبية منقطة بتلف بهدوء + شرارتين عايمين */}
                <span
                  aria-hidden
                  className="animate-spin-slow absolute h-[168px] w-[168px] rounded-full border border-dashed border-gold/30 sm:h-[236px] sm:w-[236px]"
                />
                <motion.span
                  aria-hidden
                  className="absolute -top-1 end-2 text-gold/70 sm:-top-2 sm:end-4"
                  animate={{ y: [0, -7, 0], opacity: [0.4, 0.9, 0.4], rotate: [0, 12, 0] }}
                  transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Sparkles className="h-4 w-4" />
                </motion.span>
                <motion.span
                  aria-hidden
                  className="absolute bottom-1 start-0 h-1.5 w-1.5 rounded-full bg-gold/70 sm:start-2"
                  animate={{ y: [0, -9, 0], opacity: [0.35, 0.95, 0.35] }}
                  transition={{ duration: 5.4, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
                />
                <span
                  aria-hidden
                  className="liquid-blob absolute h-[108px] w-[108px] bg-gold/20 blur-md sm:h-[156px] sm:w-[156px]"
                />
                <span
                  aria-hidden
                  className="liquid-blob liquid-blob-slow absolute h-[146px] w-[146px] bg-[#B4762A]/18 blur-xl sm:h-[204px] sm:w-[204px]"
                />
                <span className="relative grid h-[100px] w-[100px] place-items-center overflow-hidden rounded-full border-[4px] border-[#FBF6EC] bg-[#FBF6EC] shadow-[0_20px_44px_-20px_rgba(0,0,0,0.75)] sm:h-[150px] sm:w-[150px] sm:border-[5px]">
                  <CatFace state="idle" className="h-[76px] w-[92px] sm:h-[112px] sm:w-[134px]" />
                </span>
              </div>
            </Float>
          </motion.div>
        </div>
      </section>

      {/* ═══ شريط الأرقام ═══ */}
      {showNumbers && (
        <StaggerGroup className="surface grid grid-cols-3 overflow-hidden rounded-2xl" stagger={0.06}>
          {numbers.map((item) => {
            const Icon = item.icon;
            return (
              <StaggerItem key={item.label}>
                <div className="flex flex-col items-center gap-0.5 border-e border-border/80 px-2 py-3.5 last:border-e-0 sm:flex-row sm:justify-center sm:gap-2.5 sm:py-4">
                  <Icon className="mb-0.5 h-4 w-4 text-primary/60 sm:mb-0" aria-hidden />
                  <p className="font-display-ar text-xl font-black leading-none text-ink-strong tabular-nums sm:text-2xl">
                    <CountUp value={item.value} />
                  </p>
                  <p className="text-[11px] font-semibold text-muted-foreground">{item.label}</p>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      )}

      {/* ═══ الأقسام ═══ */}
      <section className="space-y-4" aria-labelledby="sections-title">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="eyebrow">الأقسام</p>
            <h2
              id="sections-title"
              className="font-display-ar text-xl font-black text-ink-strong sm:text-[26px]"
            >
              ابدأ من هنا
            </h2>
          </div>
          <span className="rule-gold mb-2 hidden flex-1 sm:block" aria-hidden />
        </div>

        <StaggerGroup className="grid gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4" stagger={0.06} delay={0.04}>
          {/* الكارت المميز — شريط عريض فوق الباقي */}
          <StaggerItem className="h-full sm:col-span-2 lg:col-span-4">
            <motion.button
              onClick={() => navigate(user ? `/${featured.key}` : "/login")}
              className="group block h-full w-full text-start"
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.99 }}
              transition={{ type: "spring", stiffness: 320, damping: 24 }}
            >
              <div className="brand-panel relative flex h-full min-h-[168px] flex-col justify-between gap-4 overflow-hidden rounded-2xl border border-white/10 p-5 sm:min-h-0 sm:flex-row sm:items-center sm:p-6">
                <span
                  aria-hidden
                  className="absolute -bottom-16 -start-10 h-48 w-48 rounded-full border border-gold/15"
                />
                <span
                  aria-hidden
                  className="absolute -bottom-24 -start-16 h-64 w-64 rounded-full border border-gold/10"
                />
                <FeaturedIcon
                  aria-hidden
                  className="pointer-events-none absolute -bottom-8 end-5 h-24 w-24 text-white/[0.05] sm:h-28 sm:w-28"
                />

                <div className="relative flex items-start gap-3.5 sm:items-center">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gold/15 text-gold ring-1 ring-gold/25 transition-transform duration-300 group-hover:scale-105">
                    <FeaturedIcon className="h-6 w-6" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-gold/90">الأكثر استخدامًا</p>
                    <h3 className="mt-1 font-display-ar text-xl font-black text-on-panel-strong sm:text-2xl">
                      {featured.title}
                    </h3>
                    <p className="mt-1 max-w-lg text-[13px] leading-relaxed text-on-panel/75 sm:text-sm">
                      {featured.desc}
                    </p>
                  </div>
                </div>

                <div className="relative flex items-center gap-3 sm:shrink-0">
                  <span className="text-[11px] font-semibold text-on-panel/45">01</span>
                  <span className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-3.5 py-2 text-[13px] font-bold text-on-panel-strong ring-1 ring-white/15 transition-colors group-hover:bg-white/15">
                    ابدأ امتحان
                    <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
                  </span>
                </div>
              </div>
            </motion.button>
          </StaggerItem>

          {/* باقي الأقسام */}
          {rest.map((section, i) => {
            const Icon = section.icon;
            return (
              <StaggerItem key={section.key} className="h-full">
                <motion.button
                  onClick={() => navigate(user ? `/${section.key}` : "/login")}
                  className="group block h-full w-full text-start"
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.99 }}
                  transition={{ type: "spring", stiffness: 320, damping: 24 }}
                >
                  <div className="surface surface-hover relative flex h-full items-start gap-3.5 rounded-2xl p-4 sm:flex-col sm:items-stretch sm:gap-0 sm:p-5">
                    <div className="flex shrink-0 items-center justify-between sm:w-full">
                      <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/[0.09] text-primary ring-1 ring-primary/10 transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="hidden text-[11px] font-black text-warning/70 tabular-nums sm:inline">
                        0{i + 2}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1 sm:mt-4">
                      <div className="flex items-center gap-2">
                        <h3 className="font-display-ar text-[17px] font-black text-ink-strong">
                          {section.title}
                        </h3>
                        <span className="text-[10px] font-bold text-warning/70 tabular-nums sm:hidden">
                          0{i + 2}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground sm:hidden">
                        {section.short}
                      </p>
                      <p className="mt-1 hidden text-[13px] leading-relaxed text-muted-foreground sm:block">
                        {section.desc}
                      </p>
                    </div>

                    <ChevronLeft
                      aria-hidden
                      className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/50 transition-all duration-300 group-hover:-translate-x-1 group-hover:text-primary sm:hidden"
                    />

                    <span className="mt-4 hidden items-center gap-1.5 text-xs font-bold text-primary/80 transition-colors group-hover:text-primary sm:inline-flex">
                      افتح القسم
                      <ChevronLeft className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-1" />
                    </span>
                  </div>
                </motion.button>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </section>
    </div>
  );
}
