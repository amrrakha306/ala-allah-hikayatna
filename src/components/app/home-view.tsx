"use client";

// ═══════════════════════════════════════════════════════
// الصفحة الرئيسية (بعد الدخول) — لوحة تحكم هادية بعمق 3D
// ═══════════════════════════════════════════════════════

import { motion, useReducedMotion } from "framer-motion";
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
import { CountUp } from "@/components/app/motion";
import { Tilt3D, Reveal3D, Polaroid, ExamWindowMock } from "@/components/app/three-d";
import { CATALOG_COUNTS } from "@/data";

interface Section {
  key: string;
  title: string;
  desc: string;
  icon: LucideIcon;
}

const SECTIONS: Section[] = [
  {
    key: "exams",
    title: "الامتحانات",
    desc: "امتحن نفسك بالوقت وشوف نتيجتك فورًا مع المراجعة والشرح.",
    icon: FileQuestion,
  },
  {
    key: "lectures",
    title: "المحاضرات",
    desc: "ملفات المحاضرات وفيديوهات الشرح في مكان واحد.",
    icon: Video,
  },
  {
    key: "sections",
    title: "السكاشن",
    desc: "ملفات السكاشن وفيديوهات شرحها.",
    icon: ClipboardList,
  },
  {
    key: "files",
    title: "ملفات إضافية",
    desc: "حل الشيتات وأسئلة السنين السابقة.",
    icon: FolderOpen,
  },
  {
    key: "summaries",
    title: "الملخصات",
    desc: "ملخصات PDF تقراها من التطبيق أو تحمّلها على طول.",
    icon: FileText,
  },
];

export function HomeView() {
  const { navigate } = useRouter();
  const { user } = useAuth();
  const reduce = useReducedMotion() === true;
  const firstName = user?.name.split(" ")[0] ?? "";

  const featured = SECTIONS[0];
  const rest = SECTIONS.slice(1);
  const FeaturedIcon = featured.icon;

  const counts = [
    { value: CATALOG_COUNTS.exams, label: "امتحان", icon: FileQuestion },
    { value: CATALOG_COUNTS.lectures, label: "محاضرة", icon: Video },
    { value: CATALOG_COUNTS.summaries, label: "ملخص", icon: FileText },
    { value: CATALOG_COUNTS.files, label: "ملف إضافي", icon: FolderOpen },
  ];

  return (
    <div className="space-y-7 sm:space-y-9">
      {/* ═══ لوحة الترحيب ═══ */}
      <section className="hero-stage rounded-[28px] sm:rounded-[32px]" aria-label="ترحيب">
        <span aria-hidden className="hero-glow -top-24 end-[10%] h-64 w-64 bg-[#E2B574]/20" />
        <span aria-hidden className="hero-glow bottom-[-30%] start-[-5%] h-72 w-72 bg-[#8B7355]/30" />

        <div className="relative z-10 grid items-center gap-8 p-6 sm:p-8 md:grid-cols-[minmax(0,1fr)_210px] md:p-10">
          <div className="space-y-5 text-center md:text-start">
            <span className="td-in inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-[11px] font-bold text-[#f7f2ea]/75">
              <Sparkles className="h-3.5 w-3.5 text-[#e2b574]" />
              نظم تغذية — جامعة المنصورة
            </span>

            <div className="space-y-3">
              <h1 className="td-in td-in-1 font-display-ar text-[28px] font-black leading-[1.18] tracking-tight text-[#fbf6ec] sm:text-[36px] lg:text-[44px]">
                {user ? (
                  <>
                    أهلًا يا {firstName}
                    <span className="mt-1 block text-brand-gradient">جاهز تذاكر؟</span>
                  </>
                ) : (
                  APP_NAME
                )}
              </h1>
              <p className="td-in td-in-2 mx-auto max-w-md text-sm leading-relaxed text-[#f7f2ea]/70 md:mx-0 md:text-[15px]">
                امتحانات، محاضرات، ملخصات — مذاكرة جماعية على أصولها.
              </p>
            </div>

            <div className="td-in td-in-3 flex flex-wrap justify-center gap-2.5 md:justify-start">
              {user ? (
                <>
                  <Button
                    onClick={() => navigate("/exams")}
                    className="group h-11 gap-2 rounded-2xl bg-[#f7f2ea] px-5 text-sm font-black text-[#1a1410] shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_12px_26px_-14px_rgba(0,0,0,0.8)] transition hover:bg-white"
                  >
                    ابدأ امتحان
                    <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
                  </Button>
                  <Button
                    onClick={() => navigate("/my-results")}
                    variant="ghost"
                    className="h-11 gap-2 rounded-2xl border border-white/16 bg-white/[0.04] px-5 text-sm font-bold text-[#f7f2ea] transition hover:border-white/30 hover:bg-white/[0.09] hover:text-white"
                  >
                    <Trophy className="h-4 w-4 text-[#e2b574]" />
                    نتايجي
                  </Button>
                </>
              ) : (
                <Button
                  onClick={() => navigate("/login")}
                  className="h-11 gap-2 rounded-2xl bg-[#f7f2ea] px-5 text-sm font-black text-[#1a1410]"
                >
                  <LogIn className="h-4 w-4" /> ابدأ معانا — سجل دخول
                </Button>
              )}
            </div>
          </div>

          {/* إطار صورة المجموعة */}
          <div className="hidden justify-center md:flex" style={{ perspective: 900 }}>
            <div className="relative">
              <span aria-hidden className="ring-soft ring-soft-gold absolute left-1/2 top-1/2 h-[118%] w-[118%] -translate-x-1/2 -translate-y-1/2" />
              <span aria-hidden className="ring-soft ring-soft-gold absolute left-1/2 top-1/2 h-[86%] w-[86%] -translate-x-1/2 -translate-y-1/2 opacity-60" />
              <Polaroid className="td-float-slow w-[156px] -rotate-[5deg]" />
            </div>
          </div>
        </div>
      </section>

      {/* ═══ أرقام سريعة ═══ */}
      <Reveal3D>
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[24px] border border-border bg-border/70 sm:grid-cols-4">
          {counts.map((item, i) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.label}
                whileHover={reduce ? undefined : { backgroundColor: "color-mix(in srgb, var(--card) 90%, var(--muted))" }}
                className="flex items-center gap-3 bg-card px-4 py-4 sm:px-5 sm:py-5"
              >
                <span className={`icon-tile h-10 w-10 rounded-xl ${i === 0 ? "icon-tile-gold" : ""}`}>
                  <Icon style={{ width: 17, height: 17 }} />
                </span>
                <div className="min-w-0">
                  <p className="font-display-ar text-[24px] font-black leading-none text-ink-strong tabular-nums">
                    <CountUp value={item.value} />
                  </p>
                  <p className="mt-1.5 text-[11.5px] font-bold text-muted-foreground">{item.label}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </Reveal3D>

      {/* ═══ الأقسام ═══ */}
      <section className="space-y-4" aria-labelledby="sections-title">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="eyebrow">الأقسام</p>
            <h2 id="sections-title" className="font-display-ar text-2xl font-black text-ink-strong sm:text-[28px]">
              ابدأ من هنا
            </h2>
          </div>
          <span className="rule-gold mb-2 hidden flex-1 sm:block" aria-hidden />
        </div>

        {/* القسم المميز */}
        <Reveal3D>
          <Tilt3D className="rounded-[24px]" max={3} hoverScale={1.004} glare={false}>
            <button onClick={() => navigate(user ? `/${featured.key}` : "/login")} className="group block w-full text-start">
              <div className="hero-stage relative grid items-center gap-7 overflow-hidden rounded-[24px] p-6 sm:grid-cols-[minmax(0,1fr)_220px] sm:p-8">
                <span aria-hidden className="hero-glow -end-16 -top-20 h-56 w-56 bg-[#E2B574]/20" />
                <div className="relative space-y-4">
                  <span className="icon-tile icon-tile-gold h-11 w-11">
                    <FeaturedIcon style={{ width: 20, height: 20 }} />
                  </span>
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-black text-[#e2b574]">الأكثر استخدامًا</p>
                    <h3 className="font-display-ar text-[24px] font-black text-[#fbf6ec] sm:text-[28px]">
                      {featured.title}
                    </h3>
                    <p className="max-w-md text-[13.5px] leading-relaxed text-[#f7f2ea]/70">{featured.desc}</p>
                  </div>
                  <span className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-[12.5px] font-black text-[#fbf6ec] transition-colors group-hover:bg-white/[0.12]">
                    ابدأ امتحان
                    <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
                  </span>
                </div>

                <div aria-hidden className="relative mx-auto hidden w-[220px] [transform:rotateY(-6deg)_rotateX(2deg)] [transform-style:preserve-3d] sm:block">
                  <span className="pointer-events-none absolute inset-x-6 -bottom-4 h-8 rounded-full bg-black/70 blur-2xl" />
                  <ExamWindowMock className="!rounded-[18px]" />
                </div>
              </div>
            </button>
          </Tilt3D>
        </Reveal3D>

        {/* باقي الأقسام */}
        <div className="stage-near grid gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {rest.map((section, i) => {
            const Icon = section.icon;
            return (
              <Reveal3D key={section.key} delay={i * 60} className="h-full">
                <Tilt3D className="h-full rounded-[20px]" max={4}>
                  <button
                    onClick={() => navigate(user ? `/${section.key}` : "/login")}
                    className="card-pro group flex h-full w-full flex-col items-start gap-4 rounded-[20px] p-5 text-start"
                  >
                    <span className="icon-tile">
                      <Icon style={{ width: 19, height: 19 }} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="font-display-ar text-[18px] font-black text-ink-strong">{section.title}</span>
                        <ChevronLeft className="h-4 w-4 shrink-0 text-muted-foreground/50 transition-all duration-300 group-hover:-translate-x-1 group-hover:text-primary" />
                      </span>
                      <span className="mt-1.5 block text-[13px] leading-relaxed text-muted-foreground">
                        {section.desc}
                      </span>
                    </span>
                  </button>
                </Tilt3D>
              </Reveal3D>
            );
          })}
        </div>
      </section>
    </div>
  );
}
