"use client";

// ═══════════════════════════════════════════════════════
// الصفحة الرئيسية (بعد الدخول) — لوحة 3D + أقسام بعمق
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
  Layers,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/components/app/router";
import { useAuth } from "@/components/app/providers";
import { APP_NAME } from "@/components/app/app-shell";
import { CountUp } from "@/components/app/motion";
import {
  Tilt3D,
  Ring3D,
  Cube3D,
  Orb3D,
  OrbitDots,
  Reveal3D,
  MASCOT_IMG,
} from "@/components/app/three-d";
import { CATALOG_COUNTS } from "@/data";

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
    { value: CATALOG_COUNTS.lectures, label: "محاضرة", icon: Layers },
    { value: CATALOG_COUNTS.summaries, label: "ملخص", icon: FileText },
    { value: CATALOG_COUNTS.files, label: "ملف", icon: FolderOpen },
  ];

  return (
    <div className="space-y-7 sm:space-y-9">
      {/* ═══ لوحة الترحيب 3D ═══ */}
      <section className="hero-3d relative rounded-[28px] border border-white/10 sm:rounded-[34px]">
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
          <span className="stage-floor" />
          <span className="animate-drift absolute -top-24 end-8 h-56 w-56 rounded-full bg-[#EBC68C]/22 blur-3xl" />
          <span className="animate-drift-slow absolute -bottom-28 start-0 h-64 w-64 rounded-full bg-[#B4762A]/25 blur-3xl" />
          <Ring3D className="absolute -start-12 top-6 h-40 w-40 opacity-50" />
          <Orb3D className="absolute bottom-10 end-[38%] h-6 w-6 opacity-70" />
          <Cube3D className="absolute end-[4%] top-[12%] opacity-60 [--cube:34px]" />
        </div>

        <div className="relative z-10 grid items-center gap-8 p-5 sm:p-8 md:grid-cols-[minmax(0,1fr)_270px] md:gap-8 md:p-10">
          <div className="order-2 space-y-5 text-center md:order-1 md:text-start">
            <span className="td-in inline-flex items-center gap-1.5 rounded-full border border-[#EBC68C]/30 bg-[#EBC68C]/10 px-3 py-1 text-[11px] font-bold text-[#EBC68C] backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              نظم تغذية — جامعة المنصورة
            </span>

            <div className="space-y-3">
              <h1 className="td-in td-in-1 text-extrude font-display-ar text-[30px] font-black leading-[1.18] tracking-tight text-[#FBF6EC] sm:text-[38px] lg:text-[48px]">
                {APP_NAME}
              </h1>
              <p className="td-in td-in-2 mx-auto max-w-md text-sm leading-relaxed text-[#F7F2EA]/82 sm:text-[15px] md:mx-0">
                امتحانات، محاضرات، ملخصات — مذاكرة جماعية على أصولها.
              </p>
            </div>

            {user && (
              <p className="td-in td-in-3 flex items-center justify-center gap-1.5 text-[13px] font-bold text-[#EBC68C] md:justify-start">
                <span className="inline-block animate-bob">👋</span> أهلًا يا {firstName} — يلا نذاكر!
              </p>
            )}

            <div className="td-in td-in-4 flex flex-wrap justify-center gap-2.5 pt-1 md:justify-start">
              {user ? (
                <>
                  <Button
                    onClick={() => navigate("/exams")}
                    className="btn-3d-gold h-12 gap-2 rounded-2xl px-6 text-sm font-black"
                  >
                    ابدأ امتحان
                    <ArrowLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    onClick={() => navigate("/my-results")}
                    variant="ghost"
                    className="btn-3d-ghost h-12 gap-2 rounded-2xl px-5 text-sm font-bold"
                  >
                    <Trophy className="h-4 w-4 text-[#EBC68C]" />
                    نتايجي
                  </Button>
                </>
              ) : (
                <Button
                  onClick={() => navigate("/login")}
                  className="btn-3d-gold h-12 gap-2 rounded-2xl px-6 text-sm font-black"
                >
                  <LogIn className="h-4 w-4" /> ابدأ معانا — سجل دخول
                </Button>
              )}
            </div>
          </div>

          {/* صورة المجموعة 3D */}
          <div className="order-1 mx-auto w-full max-w-[250px] md:order-2 md:max-w-none" style={{ perspective: 1000 }}>
            <div className="relative aspect-square">
              <div aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center">
                <Ring3D className="absolute h-[112%] w-[112%] opacity-70" />
                <Ring3D className="absolute h-[86%] w-[86%] opacity-40 [animation-duration:17s]" />
                <OrbitDots />
              </div>
              <div className="mascot-frame absolute inset-[8%]">
                <div className="card-3d card-3d-ring relative h-full w-full rounded-[2rem] p-2">
                  <div className="relative h-full w-full overflow-hidden rounded-[1.55rem] bg-[#3b2c1e]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={MASCOT_IMG}
                      alt="قطة المجموعة شايلة لافتة «تسقط الدراسة»"
                      width={469}
                      height={469}
                      draggable={false}
                      className="h-full w-full select-none object-cover"
                    />
                    <span aria-hidden className="mascot-shine" />
                    <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#120c08]/85 to-transparent" />
                    <p className="absolute inset-x-2 bottom-2 truncate rounded-xl border border-white/15 bg-[#1a120c]/70 px-2.5 py-1.5 text-center text-[10px] font-black text-[#FBF3E4] backdrop-blur">
                      تسقط الدراسة 😴 بس الامتحان لسه جاي
                    </p>
                  </div>
                </div>
              </div>
              <span aria-hidden className="pointer-events-none absolute inset-x-[16%] bottom-[-2%] h-6 rounded-full bg-black/60 blur-xl" />
            </div>
          </div>
        </div>
      </section>

      {/* ═══ شريط الأرقام ═══ */}
      <Reveal3D>
        <div className="stage-near grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {counts.map((item, i) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.label}
                whileHover={reduce ? undefined : { y: -5, scale: 1.02 }}
                transition={{ type: "spring", stiffness: 320, damping: 20 }}
                className="card-3d flex items-center gap-3 rounded-2xl px-4 py-4"
              >
                <span className={`icon-3d h-11 w-11 shrink-0 ${i % 2 === 1 ? "icon-3d-gold" : ""}`}>
                  <Icon style={{ width: 20, height: 20 }} />
                </span>
                <div className="min-w-0">
                  <p className="text-emboss font-display-ar text-2xl font-black leading-none text-ink-strong tabular-nums">
                    <CountUp value={item.value} />
                  </p>
                  <p className="mt-1 text-[11px] font-bold text-muted-foreground">{item.label}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </Reveal3D>

      {/* ═══ الأقسام ═══ */}
      <section className="space-y-4" aria-labelledby="sections-title">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="eyebrow">الأقسام</p>
            <h2
              id="sections-title"
              className="text-emboss font-display-ar text-2xl font-black text-ink-strong sm:text-[28px]"
            >
              ابدأ من هنا
            </h2>
          </div>
          <span className="rule-gold mb-2 hidden flex-1 sm:block" aria-hidden />
        </div>

        <Reveal3D>
          <Tilt3D className="rounded-[28px]" max={5} hoverScale={1.005}>
            <button
              onClick={() => navigate(user ? `/${featured.key}` : "/login")}
              className="group block w-full text-start"
            >
              <div className="hero-3d relative flex min-h-[180px] flex-col justify-between gap-4 overflow-hidden rounded-[28px] border border-white/10 p-5 sm:min-h-0 sm:flex-row sm:items-center sm:p-7">
                <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
                  <span className="stage-floor !opacity-50" />
                  <Ring3D className="absolute -bottom-16 -start-10 h-56 w-56 opacity-50" />
                  <Orb3D className="absolute end-[28%] top-4 h-8 w-8 opacity-70" />
                </span>
                <FeaturedIcon
                  aria-hidden
                  className="pointer-events-none absolute -bottom-8 end-5 h-28 w-28 text-white/[0.06] transition-transform duration-500 group-hover:-translate-y-2 group-hover:rotate-6"
                />

                <div className="relative flex items-start gap-4 sm:items-center">
                  <span className="icon-3d icon-3d-gold h-14 w-14 shrink-0 !rounded-2xl transition-transform duration-300 group-hover:[transform:translateZ(26px)_rotate(-6deg)_scale(1.06)]">
                    <FeaturedIcon style={{ width: 26, height: 26 }} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-black text-[#EBC68C]">الأكثر استخدامًا</p>
                    <h3 className="mt-1 font-display-ar text-2xl font-black text-[#FBF6EC] sm:text-[28px]">
                      {featured.title}
                    </h3>
                    <p className="mt-1 max-w-lg text-[13px] leading-relaxed text-[#F7F2EA]/75 sm:text-sm">
                      {featured.desc}
                    </p>
                  </div>
                </div>

                <div className="relative flex items-center gap-3 sm:shrink-0">
                  <span className="text-[11px] font-black text-[#F7F2EA]/45">01</span>
                  <span className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 text-[13px] font-black text-[#FBF6EC] shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_4px_0_rgba(0,0,0,0.35)] backdrop-blur transition-colors group-hover:bg-white/15">
                    ابدأ امتحان
                    <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
                  </span>
                </div>
              </div>
            </button>
          </Tilt3D>
        </Reveal3D>

        <div className="stage-near grid gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {rest.map((section, i) => {
            const Icon = section.icon;
            return (
              <Reveal3D key={section.key} delay={i * 80} className="h-full">
                <Tilt3D className="h-full rounded-[24px]" max={9}>
                  <button
                    onClick={() => navigate(user ? `/${section.key}` : "/login")}
                    className="group block h-full w-full text-start"
                  >
                    <div className="card-3d relative flex h-full items-start gap-4 overflow-hidden rounded-[24px] p-5 sm:flex-col sm:gap-0">
                      <span
                        aria-hidden
                        className="pointer-events-none absolute -end-2 -top-6 font-display-ar text-[78px] font-black leading-none text-primary/[0.06] transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-110 dark:text-white/[0.05]"
                      >
                        0{i + 2}
                      </span>
                      <span className="icon-3d relative h-12 w-12 shrink-0 transition-transform duration-300 group-hover:[transform:translateZ(30px)_rotate(-6deg)_scale(1.08)] sm:mb-5 sm:h-13 sm:w-13">
                        <Icon style={{ width: 23, height: 23 }} />
                      </span>

                      <div className="relative min-w-0 flex-1 sm:mt-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-display-ar text-[18px] font-black text-ink-strong">
                            {section.title}
                          </h3>
                        </div>
                        <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground sm:hidden">
                          {section.short}
                        </p>
                        <p className="mt-1.5 hidden text-[13px] leading-relaxed text-muted-foreground sm:block">
                          {section.desc}
                        </p>
                        <span className="mt-4 hidden items-center gap-1.5 text-xs font-black text-primary sm:inline-flex">
                          افتح القسم
                          <ChevronLeft className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-1" />
                        </span>
                      </div>

                      <ChevronLeft
                        aria-hidden
                        className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/50 transition-all duration-300 group-hover:-translate-x-1 group-hover:text-primary sm:hidden"
                      />
                    </div>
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
