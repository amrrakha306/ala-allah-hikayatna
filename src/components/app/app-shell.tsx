"use client";

// ═══════════════════════════════════════════════════════
// هيكل التطبيق: هيدر ثابت + نافيغيشن سفلي للموبايل + فوتر
// ═══════════════════════════════════════════════════════

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTheme } from "next-themes";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { EASE_SOFT, PageFade } from "@/components/app/motion";
import { SceneBackdrop } from "@/components/app/three-d";
import {
  Home,
  FileQuestion,
  Video,
  FileText,
  ClipboardList,
  FolderOpen,
  User as UserIcon,
  LogOut,
  Sun,
  Moon,
  ShieldCheck,
  Trophy,
  Heart,
  Menu,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useRouter } from "@/components/app/router";
import { useAuth } from "@/components/app/providers";
import { useToast } from "@/hooks/use-toast";

export const APP_NAME = "على الله حكايتنا 😴📚";

// ?v=2 — يغيّر رابط الصورة عند تغييرها عشان الكاش (المتصفح + next/image) يتحدّث
export const MASCOT_SRC = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/mascot.jpg?v=3`;

// ─── الشعار: العلامة (رأس القطة ثلاثي الأبعاد) ────────────

const LOGO_SRC = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/brand/mark.png?v=1`;

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <span
      className="group relative inline-flex shrink-0 items-center justify-center [perspective:300px]"
      style={{ width: size, height: size }}
      aria-hidden
    >
      {/* هالة ذهبية تحت الشعار */}
      <span className="pointer-events-none absolute inset-0 rounded-full bg-[#EBC68C]/0 blur-md transition-colors duration-500 group-hover:bg-[#EBC68C]/45" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={LOGO_SRC}
        alt=""
        width={size}
        height={size}
        draggable={false}
        className="relative h-full w-full select-none object-contain drop-shadow-[0_6px_10px_rgba(42,33,27,0.28)] transition-transform duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateY(28deg)_rotateX(-12deg)_scale(1.1)_translateZ(8px)]"
      />
    </span>
  );
}

// ─── زر تبديل الوضع الليلي ───────────────────────────────
// الأيقونات تتغير بالـ CSS (مش بالـ JS) لتفادي أي hydration mismatch
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="تبديل الوضع الليلي"
      className="h-11 w-11 rounded-xl"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <Sun className="hidden h-5 w-5 dark:block" />
      <Moon className="block h-5 w-5 dark:hidden" />
    </Button>
  );
}

// ─── روابط التنقل ────────────────────────────────────────

const NAV_ITEMS = [
  { href: "/", label: "الرئيسية", icon: Home, key: "" },
  { href: "/exams", label: "الامتحانات", icon: FileQuestion, key: "exams" },
  { href: "/lectures", label: "المحاضرات", icon: Video, key: "lectures" },
  { href: "/sections", label: "السكاشن", icon: ClipboardList, key: "sections" },
  { href: "/files", label: "الملفات", icon: FolderOpen, key: "files" },
  { href: "/summaries", label: "الملخصات", icon: FileText, key: "summaries" },
];

// ─── الهيدر ──────────────────────────────────────────────

function Header() {
  const { route, navigate } = useRouter();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const activeKey = route.segments[0] ?? "";
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 26, restDelta: 0.001 });

  // ظل خفيف للهيدر أول ما الصفحة تنزل + شريط تقدم القراءة
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // نقفل قائمة الموبايل مع أي تنقّل
  useEffect(() => {
    setMenuOpen(false);
  }, [route.path]);

  async function handleLogout() {
    await logout();
    toast({ title: "خرجت من حسابك، سلام! 👋" });
    navigate("/");
  }

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b bg-background/72 backdrop-blur-2xl transition-[box-shadow,background-color,border-color] duration-500 ${
        scrolled
          ? "border-border/80 bg-background/88 shadow-[0_18px_40px_-28px_rgba(42,33,27,0.65),0_1px_0_rgba(255,255,255,0.5)_inset] dark:shadow-[0_18px_40px_-24px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.05)_inset]"
          : "border-border/50"
      }`}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-warning/35 to-transparent"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-24 bg-gradient-to-b from-[#EBC68C]/10 to-transparent"
      />
      <motion.span
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-[2px] origin-right bg-primary/45"
        style={{ scaleX: progress }}
      />
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-2 px-4 sm:px-6">
        {/* الشعار والاسم */}
        <button
          onClick={() => navigate("/")}
          className="flex min-w-0 items-center gap-2.5 text-start"
          aria-label="الصفحة الرئيسية"
        >
          <Logo size={38} />
          <span className="hidden min-w-0 flex-col leading-tight sm:flex">
            <span className="truncate text-base font-extrabold text-foreground">{APP_NAME}</span>
            <span className="truncate text-[11px] font-medium text-muted-foreground">
              امتحانات • محاضرات • ملخصات
            </span>
          </span>
        </button>

        {/* روابط الديسكتوب — الخلفية بتزحلق بين العناصر */}
        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="التنقل الرئيسي">
          {NAV_ITEMS.map((item) => {
            const active = activeKey === item.key;
            return (
              <button
                key={item.href}
                onClick={() => navigate(item.href)}
                className={`relative rounded-xl px-3 py-2 text-sm font-bold transition-colors ${
                  active
                    ? "text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                }`}
                aria-current={active ? "page" : undefined}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-xl bg-gradient-to-b from-primary to-[color-mix(in_srgb,var(--primary)_82%,#000)] shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_3px_0_color-mix(in_srgb,var(--primary)_55%,#000),0_10px_18px_-8px_rgba(42,33,27,0.55)] ring-1 ring-inset ring-white/15"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
          {user?.role === "ADMIN" && (
            <button
              onClick={() => navigate("/admin")}
              aria-current={activeKey === "admin" ? "page" : undefined}
              className={`relative flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold transition-colors ${
                activeKey === "admin"
                  ? "text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
              }`}
            >
              {activeKey === "admin" && (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 rounded-xl bg-primary shadow-sm"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <ShieldCheck className="relative z-10 h-4 w-4" />
              <span className="relative z-10">لوحة الأدمن</span>
            </button>
          )}
        </nav>

        {/* الإجراءات */}
        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className={`h-11 w-11 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:bg-muted lg:hidden ${user ? "hidden" : "flex"}`}
            aria-label={menuOpen ? "اقفل القائمة" : "افتح القائمة"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={menuOpen ? "close" : "open"}
                initial={{ opacity: 0, rotate: -45, scale: 0.8 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 45, scale: 0.8 }}
                transition={{ duration: 0.2 }}
                className="flex"
              >
                {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </motion.span>
            </AnimatePresence>
          </button>
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-2 font-bold shadow-sm transition-colors hover:bg-muted"
                  aria-label="حسابي"
                >
                  <Avatar className="h-7 w-7 border border-border">
                    <AvatarFallback className="bg-primary text-xs font-black text-primary-foreground">
                      {user.name.trim().charAt(0) || "ط"}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-28 truncate text-sm sm:inline">{user.name}</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <p className="truncate font-bold">{user.name}</p>
                  <p className="truncate text-xs font-normal text-muted-foreground">{user.email}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate("/my-results")} className="gap-2 font-semibold">
                  <Trophy className="h-4 w-4 text-primary" /> نتايجي
                </DropdownMenuItem>
                {user.role === "ADMIN" && (
                  <DropdownMenuItem onClick={() => navigate("/admin")} className="gap-2 font-semibold">
                    <ShieldCheck className="h-4 w-4 text-primary" /> لوحة الأدمن
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="gap-2 font-semibold text-destructive focus:text-destructive">
                  <LogOut className="h-4 w-4" /> تسجيل الخروج
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              onClick={() => navigate("/login")}
              className="h-10 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground"
            >
              دخول
            </Button>
          )}
        </div>
      </div>

      {/* قائمة الموبايل — بتنزل بحركة وتخرج بنفس الحركة */}
      <AnimatePresence initial={false}>
        {menuOpen && (
          <motion.div
            key="mobile-menu"
            id="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE_SOFT }}
            className="overflow-hidden border-t border-border/70 bg-background/95 backdrop-blur-xl lg:hidden"
          >
            <nav className="mx-auto max-w-[1200px] px-4 py-3" aria-label="قائمة الموبايل">
              {NAV_ITEMS.map((item, i) => (
                <motion.button
                  key={item.href}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.28, delay: 0.04 + i * 0.05, ease: EASE_SOFT }}
                  onClick={() => navigate(item.href)}
                  aria-current={activeKey === item.key ? "page" : undefined}
                  className={`flex min-h-[48px] w-full items-center gap-3 rounded-xl px-3 text-start text-sm font-bold transition-colors ${
                    activeKey === item.key
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-muted/70"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </motion.button>
              ))}
              {user?.role === "ADMIN" && (
                <motion.button
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.28, delay: 0.24, ease: EASE_SOFT }}
                  onClick={() => navigate("/admin")}
                  className="flex min-h-[48px] w-full items-center gap-3 rounded-xl px-3 text-start text-sm font-bold text-muted-foreground"
                >
                  <ShieldCheck className="h-4 w-4" /> لوحة الأدمن
                </motion.button>
              )}
              {!user && (
                <motion.button
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.28, delay: 0.24, ease: EASE_SOFT }}
                  onClick={() => navigate("/login")}
                  className="flex min-h-[48px] w-full items-center gap-3 rounded-xl px-3 text-start text-sm font-bold text-primary"
                >
                  <LogOut className="h-4 w-4" /> دخول
                </motion.button>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

// ─── الفوتر (ديسكتوب) ────────────────────────────────────

function Footer() {
  return (
    <footer className="relative mt-auto hidden border-t border-border/70 bg-card/60 backdrop-blur-xl md:block">
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-[#B4762A]/45 to-transparent"
      />
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-6 py-6 text-sm text-muted-foreground sm:flex-row">
        <div className="flex items-center gap-2.5">
          <Logo size={34} />
          <div className="leading-tight">
            <p className="font-extrabold text-foreground">{APP_NAME}</p>
            <p className="text-[11px] text-muted-foreground">امتحانات • محاضرات • ملخصات</p>
          </div>
        </div>
        <p className="flex items-center gap-1.5 text-xs">
          صُنع بـ <Heart className="h-3.5 w-3.5 animate-bob fill-primary text-primary" /> لأعضاء المجموعة
        </p>
      </div>
    </footer>
  );
}

// ─── الهيكل الكامل ───────────────────────────────────────

// ─── شريط التنقل السفلي (موبايل) — زجاجي زي التطبيقات ───

function MobileTabBar() {
  const { route, navigate } = useRouter();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [moreOpen, setMoreOpen] = useState(false);
  const activeKey = route.segments[0] ?? "";

  // نقفل قائمة «المزيد» مع أي تنقّل
  useEffect(() => {
    setMoreOpen(false);
  }, [route.path]);

  if (!user) return null;

  const tabs = [
    { href: "/", label: "الرئيسية", icon: Home, key: "" },
    { href: "/exams", label: "الامتحانات", icon: FileQuestion, key: "exams" },
    { href: "/lectures", label: "المحاضرات", icon: Video, key: "lectures" },
    { href: "/sections", label: "السكاشن", icon: ClipboardList, key: "sections" },
  ];

  const moreLinks = [
    { href: "/files", label: "ملفات إضافية", icon: FolderOpen },
    { href: "/summaries", label: "الملخصات", icon: FileText },
    { href: "/my-results", label: "نتايجي", icon: Trophy },
    ...(user.role === "ADMIN" ? [{ href: "/admin", label: "لوحة الأدمن", icon: ShieldCheck }] : []),
  ];

  const moreActive = moreLinks.some((l) => l.href === `/${activeKey}`);

  async function handleLogout() {
    setMoreOpen(false);
    await logout();
    toast({ title: "خرجت من حسابك، سلام! 👋" });
    navigate("/");
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 lg:hidden">
      {/* قائمة المزيد */}
      <AnimatePresence>
        {moreOpen && (
          <motion.div
            key="more-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 -z-10 bg-ink-strong/25 backdrop-blur-sm"
            onClick={() => setMoreOpen(false)}
            aria-hidden
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {moreOpen && (
          <motion.div
            key="more-panel"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.24, ease: EASE_SOFT }}
            className="mx-3 mb-2 overflow-hidden rounded-3xl border border-white/60 bg-card/75 p-1.5 shadow-[0_18px_50px_-18px_rgba(42,33,27,0.5)] backdrop-blur-2xl dark:border-white/10 dark:bg-card/60"
          >
            {moreLinks.map((link, i) => (
              <motion.button
                key={link.href}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.22, delay: 0.03 + i * 0.03, ease: EASE_SOFT }}
                onClick={() => navigate(link.href)}
                className={`flex min-h-[44px] w-full items-center gap-3 rounded-2xl px-3 text-start text-sm font-bold transition-colors ${
                  route.path === link.href
                    ? "bg-primary/10 text-primary"
                    : "text-foreground hover:bg-muted/60"
                }`}
              >
                <link.icon className="h-4.5 w-4.5 text-primary" />
                {link.label}
              </motion.button>
            ))}
            <button
              onClick={handleLogout}
              className="flex min-h-[44px] w-full items-center gap-3 rounded-2xl px-3 text-start text-sm font-bold text-destructive transition-colors hover:bg-destructive/10"
            >
              <LogOut className="h-4.5 w-4.5" /> تسجيل الخروج
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* الشريط الزجاجي */}
      <div className="px-3" style={{ paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 12px)" }}>
        <nav
          aria-label="التنقل السفلي"
          className="relative flex items-stretch gap-0.5 rounded-[26px] border border-white/60 bg-card/55 p-1.5 shadow-[0_12px_40px_-14px_rgba(42,33,27,0.45)] backdrop-blur-2xl dark:border-white/10 dark:bg-card/45"
        >
          {tabs.map((tab) => {
            const active = activeKey === tab.key;
            return (
              <motion.button
                key={tab.href}
                onClick={() => navigate(tab.href)}
                whileTap={{ scale: 0.94 }}
                aria-current={active ? "page" : undefined}
                className={`relative flex flex-1 flex-col items-center gap-1 rounded-[20px] px-1 py-2 text-[10px] font-bold transition-colors ${
                  active ? "text-primary-foreground" : "text-muted-foreground"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-tab-pill"
                    className="absolute inset-0 rounded-[20px] bg-primary shadow-sm"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <tab.icon className="relative z-10 h-[22px] w-[22px]" />
                <span className="relative z-10 leading-none">{tab.label}</span>
              </motion.button>
            );
          })}

          {/* المزيد */}
          <motion.button
            onClick={() => setMoreOpen((v) => !v)}
            whileTap={{ scale: 0.94 }}
            aria-expanded={moreOpen}
            aria-label="المزيد"
            className={`relative flex flex-1 flex-col items-center gap-1 rounded-[20px] px-1 py-2 text-[10px] font-bold transition-colors ${
              moreOpen || moreActive ? "text-primary-foreground" : "text-muted-foreground"
            }`}
          >
            {(moreOpen || moreActive) && (
              <motion.span
                layoutId="mobile-tab-pill"
                className="absolute inset-0 rounded-[20px] bg-primary shadow-sm"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <Menu className="relative z-10 h-[22px] w-[22px]" />
            <span className="relative z-10 leading-none">المزيد</span>
          </motion.button>
        </nav>
      </div>
    </div>
  );
}

// ترتيب الأقسام زي ما هي في الشريط — أساس اتجاه حركة الصفحات
const PAGE_ORDER = ["", "exams", "lectures", "sections", "files", "summaries", "my-results"];

export function AppShell({ children }: { children: ReactNode }) {
  const { route } = useRouter();
  const section = route.segments[0] ?? "";
  const prevSection = useRef(section);

  // اتجاه الحركة: -1 لو رايح لتاب على الشمال، +1 لو رايح لتاب على اليمين
  let direction = 1;
  if (prevSection.current !== section) {
    const from = PAGE_ORDER.indexOf(prevSection.current);
    const to = PAGE_ORDER.indexOf(section);
    if (from !== -1 && to !== -1 && to > from) direction = -1;
  }

  useEffect(() => {
    prevSection.current = section;
  }, [section]);

  return (
    <div className="flex min-h-screen flex-col">
      <SceneBackdrop />
      <Header />
      <main className="mx-auto w-full max-w-[1200px] flex-1 overflow-x-clip px-4 pb-28 pt-4 sm:px-6 md:pt-8 lg:pb-14">
        <PageFade routeKey={route.path} direction={direction}>
          {children}
        </PageFade>
      </main>
      <Footer />
      <MobileTabBar />
    </div>
  );
}
