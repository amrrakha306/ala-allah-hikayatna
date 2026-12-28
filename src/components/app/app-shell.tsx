"use client";

// ═══════════════════════════════════════════════════════
// هيكل التطبيق: هيدر زجاجي + تنقل سفلي للموبايل + فوتر هادي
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
  LogOut,
  Sun,
  Moon,
  ShieldCheck,
  Trophy,
  Heart,
  Menu,
  X,
  ArrowUpLeft,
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

export const MASCOT_SRC = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/mascot.jpg?v=5`;

const LOGO_SRC = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/brand/mark.png?v=1`;

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <span
      className="group relative inline-flex shrink-0 items-center justify-center [perspective:300px]"
      style={{ width: size, height: size }}
      aria-hidden
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={LOGO_SRC}
        alt=""
        width={size}
        height={size}
        draggable={false}
        className="h-full w-full select-none object-contain drop-shadow-[0_4px_8px_rgba(42,33,27,0.22)] transition-transform duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateY(24deg)_rotateX(-10deg)_scale(1.08)]"
      />
    </span>
  );
}

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="تبديل الوضع الليلي"
      className="h-10 w-10 rounded-full border border-transparent text-muted-foreground hover:border-border hover:bg-card hover:text-foreground"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <Sun className="hidden h-[18px] w-[18px] dark:block" />
      <Moon className="block h-[18px] w-[18px] dark:hidden" />
    </Button>
  );
}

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

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
      className={`sticky top-0 z-40 w-full border-b backdrop-blur-xl transition-[background-color,border-color,box-shadow] duration-300 ${
        scrolled
          ? "border-border/80 bg-background/86 shadow-[0_14px_34px_-30px_rgba(42,33,27,0.7)] dark:shadow-[0_14px_34px_-24px_rgba(0,0,0,0.9)]"
          : "border-border/60 bg-background/72"
      }`}
    >
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-6">
        {/* الشعار والاسم */}
        <button
          onClick={() => navigate("/")}
          className="flex min-w-0 items-center gap-2.5 rounded-xl text-start"
          aria-label="الصفحة الرئيسية"
        >
          <Logo size={36} />
          <span className="hidden min-w-0 flex-col leading-tight sm:flex">
            <span className="truncate font-display-ar text-[15px] font-extrabold text-foreground">
              {APP_NAME}
            </span>
            <span className="truncate text-[10.5px] font-semibold text-muted-foreground">
              امتحانات • محاضرات • ملخصات
            </span>
          </span>
        </button>

        {/* روابط الديسكتوب داخل كبسولة واحدة */}
        <nav
          className="hidden items-center gap-0.5 rounded-full border border-border/70 bg-card/60 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] backdrop-blur lg:flex dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
          aria-label="التنقل الرئيسي"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeKey === item.key;
            return (
              <button
                key={item.href}
                onClick={() => navigate(item.href)}
                className={`relative rounded-full px-3.5 py-1.5 text-[13px] font-bold transition-colors ${
                  active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
                aria-current={active ? "page" : undefined}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full bg-primary shadow-[0_1px_2px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.18)]"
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
              className={`relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-bold transition-colors ${
                activeKey === "admin" ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {activeKey === "admin" && (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 rounded-full bg-primary shadow-sm"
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
            className={`h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted lg:hidden ${
              user ? "hidden" : "flex"
            }`}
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
                transition={{ duration: 0.18 }}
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
                  className="flex h-10 items-center gap-2 rounded-full border border-border bg-card px-1.5 font-bold transition-colors hover:bg-muted"
                  aria-label="حسابي"
                >
                  <Avatar className="h-7 w-7 border border-border">
                    <AvatarFallback className="bg-primary text-xs font-black text-primary-foreground">
                      {user.name.trim().charAt(0) || "ط"}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-28 truncate pe-1.5 text-sm sm:inline">{user.name}</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-2xl">
                <DropdownMenuLabel>
                  <p className="truncate font-bold">{user.name}</p>
                  <p className="truncate text-xs font-normal text-muted-foreground">{user.email}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate("/my-results")} className="gap-2 rounded-lg font-semibold">
                  <Trophy className="h-4 w-4 text-primary" /> نتايجي
                </DropdownMenuItem>
                {user.role === "ADMIN" && (
                  <DropdownMenuItem onClick={() => navigate("/admin")} className="gap-2 rounded-lg font-semibold">
                    <ShieldCheck className="h-4 w-4 text-primary" /> لوحة الأدمن
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="gap-2 rounded-lg font-semibold text-destructive focus:text-destructive"
                >
                  <LogOut className="h-4 w-4" /> تسجيل الخروج
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              onClick={() => navigate("/login")}
              className="h-10 rounded-full bg-primary px-5 text-[13px] font-bold text-primary-foreground shadow-[0_1px_2px_rgba(0,0,0,0.18),inset_0_1px_0_rgba(255,255,255,0.18)] hover:bg-primary/92"
            >
              دخول
            </Button>
          )}
        </div>
      </div>

      {/* شريط تقدّم التمرير */}
      <motion.span
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-[2px] origin-right bg-gradient-to-l from-[#c9964f] to-[#e2b574]"
        style={{ scaleX: progress }}
      />

      {/* قائمة الموبايل */}
      <AnimatePresence initial={false}>
        {menuOpen && (
          <motion.div
            key="mobile-menu"
            id="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: EASE_SOFT }}
            className="overflow-hidden border-t border-border/70 bg-background/95 backdrop-blur-xl lg:hidden"
          >
            <nav className="mx-auto grid max-w-[1200px] grid-cols-2 gap-1.5 px-4 py-3" aria-label="قائمة الموبايل">
              {NAV_ITEMS.map((item, i) => (
                <motion.button
                  key={item.href}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: 0.03 + i * 0.04, ease: EASE_SOFT }}
                  onClick={() => navigate(item.href)}
                  aria-current={activeKey === item.key ? "page" : undefined}
                  className={`flex min-h-[48px] w-full items-center gap-2.5 rounded-xl px-3 text-start text-[13px] font-bold transition-colors ${
                    activeKey === item.key
                      ? "bg-primary text-primary-foreground"
                      : "bg-card/60 text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </motion.button>
              ))}
              {!user && (
                <motion.button
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: 0.2, ease: EASE_SOFT }}
                  onClick={() => navigate("/login")}
                  className="flex min-h-[48px] w-full items-center gap-2.5 rounded-xl px-3 text-start text-[13px] font-bold text-primary"
                >
                  <ArrowUpLeft className="h-4 w-4" /> دخول
                </motion.button>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

// ─── الفوتر ──────────────────────────────────────────────

function Footer() {
  const { navigate } = useRouter();
  const links = [
    { href: "/exams", label: "الامتحانات" },
    { href: "/lectures", label: "المحاضرات" },
    { href: "/summaries", label: "الملخصات" },
    { href: "/files", label: "الملفات" },
  ];
  return (
    <footer className="relative mt-auto hidden border-t border-border/70 bg-card/45 backdrop-blur-xl md:block">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col items-center justify-between gap-4 px-6 py-7 sm:flex-row">
        <button onClick={() => navigate("/")} className="flex items-center gap-2.5 text-start">
          <Logo size={32} />
          <span className="leading-tight">
            <span className="block font-display-ar text-sm font-extrabold text-foreground">{APP_NAME}</span>
            <span className="block text-[11px] text-muted-foreground">منصة طلبة نظم التغذية — جامعة المنصورة</span>
          </span>
        </button>
        <nav className="flex items-center gap-5 text-[12.5px] font-bold text-muted-foreground" aria-label="روابط الفوتر">
          {links.map((l) => (
            <button key={l.href} onClick={() => navigate(l.href)} className="transition-colors hover:text-foreground">
              {l.label}
            </button>
          ))}
        </nav>
        <p className="flex items-center gap-1.5 text-[11.5px] font-semibold text-muted-foreground">
          صُنع بـ <Heart className="h-3.5 w-3.5 fill-primary text-primary" /> لأعضاء المجموعة
        </p>
      </div>
    </footer>
  );
}

// ─── شريط التنقل السفلي (موبايل) ─────────────────────────

function MobileTabBar() {
  const { route, navigate } = useRouter();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [moreOpen, setMoreOpen] = useState(false);
  const activeKey = route.segments[0] ?? "";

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
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: EASE_SOFT }}
            className="mx-3 mb-2 overflow-hidden rounded-3xl border border-border bg-card/90 p-1.5 shadow-[0_24px_60px_-24px_rgba(42,33,27,0.55)] backdrop-blur-2xl"
          >
            {moreLinks.map((link, i) => (
              <motion.button
                key={link.href}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: 0.02 + i * 0.03, ease: EASE_SOFT }}
                onClick={() => navigate(link.href)}
                className={`flex min-h-[46px] w-full items-center gap-3 rounded-2xl px-3 text-start text-sm font-bold transition-colors ${
                  route.path === link.href ? "bg-primary/10 text-primary" : "text-foreground hover:bg-muted/60"
                }`}
              >
                <link.icon className="h-[18px] w-[18px] text-primary" />
                {link.label}
              </motion.button>
            ))}
            <button
              onClick={handleLogout}
              className="flex min-h-[46px] w-full items-center gap-3 rounded-2xl px-3 text-start text-sm font-bold text-destructive transition-colors hover:bg-destructive/10"
            >
              <LogOut className="h-[18px] w-[18px]" /> تسجيل الخروج
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="px-3" style={{ paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 12px)" }}>
        <nav
          aria-label="التنقل السفلي"
          className="relative flex items-stretch gap-0.5 rounded-[24px] border border-border/80 bg-card/80 p-1.5 shadow-[0_18px_44px_-20px_rgba(42,33,27,0.5)] backdrop-blur-2xl dark:bg-card/70"
        >
          {tabs.map((tab) => {
            const active = activeKey === tab.key;
            return (
              <motion.button
                key={tab.href}
                onClick={() => navigate(tab.href)}
                whileTap={{ scale: 0.95 }}
                aria-current={active ? "page" : undefined}
                className={`relative flex flex-1 flex-col items-center gap-1 rounded-[18px] px-1 py-2 text-[10px] font-bold transition-colors ${
                  active ? "text-primary-foreground" : "text-muted-foreground"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-tab-pill"
                    className="absolute inset-0 rounded-[18px] bg-primary shadow-sm"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <tab.icon className="relative z-10 h-[21px] w-[21px]" />
                <span className="relative z-10 leading-none">{tab.label}</span>
              </motion.button>
            );
          })}

          <motion.button
            onClick={() => setMoreOpen((v) => !v)}
            whileTap={{ scale: 0.95 }}
            aria-expanded={moreOpen}
            aria-label="المزيد"
            className={`relative flex flex-1 flex-col items-center gap-1 rounded-[18px] px-1 py-2 text-[10px] font-bold transition-colors ${
              moreOpen || moreActive ? "text-primary-foreground" : "text-muted-foreground"
            }`}
          >
            {(moreOpen || moreActive) && (
              <motion.span
                layoutId="mobile-tab-pill"
                className="absolute inset-0 rounded-[18px] bg-primary shadow-sm"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <Menu className="relative z-10 h-[21px] w-[21px]" />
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
      <main className="mx-auto w-full max-w-[1200px] flex-1 overflow-x-clip px-4 pb-28 pt-5 sm:px-6 md:pt-8 lg:pb-16">
        <PageFade routeKey={route.path} direction={direction}>
          {children}
        </PageFade>
      </main>
      <Footer />
      <MobileTabBar />
    </div>
  );
}
