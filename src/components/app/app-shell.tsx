"use client";

// ═══════════════════════════════════════════════════════
// هيكل التطبيق: هيدر ثابت + نافيغيشن سفلي للموبايل + فوتر
// ═══════════════════════════════════════════════════════

import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useTheme } from "next-themes";
import {
  Home,
  FileQuestion,
  Video,
  FileText,
  User as UserIcon,
  LogOut,
  Sun,
  Moon,
  ShieldCheck,
  Trophy,
  Heart,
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

export const APP_NAME = "على الله حكايتنا";

// ─── الشعار: القطة + الاسم ───────────────────────────────

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <span
      className="relative inline-flex shrink-0 overflow-hidden rounded-xl border-2 border-primary/30 shadow-sm"
      style={{ width: size, height: size }}
      aria-hidden
    >
      <Image src="/mascot.jpg" alt="شعار المجموعة" fill sizes="96px" className="object-cover" />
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
      className="h-10 w-10 rounded-xl"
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
  { href: "/summaries", label: "الملخصات", icon: FileText, key: "summaries" },
];

// ─── الهيدر ──────────────────────────────────────────────

function Header() {
  const { route, navigate } = useRouter();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const activeKey = route.segments[0] ?? "";

  async function handleLogout() {
    await logout();
    toast({ title: "خرجت من حسابك، سلام! 👋" });
    navigate("/");
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-2 px-4 sm:px-6 md:h-16">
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

        {/* روابط الديسكتوب */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="التنقل الرئيسي">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.href}
              onClick={() => navigate(item.href)}
              className={`rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
                activeKey === item.key
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
              aria-current={activeKey === item.key ? "page" : undefined}
            >
              {item.label}
            </button>
          ))}
          {user?.role === "ADMIN" && (
            <button
              onClick={() => navigate("/admin")}
              className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
                activeKey === "admin"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              لوحة الأدمن
            </button>
          )}
        </nav>

        {/* الإجراءات */}
        <div className="flex items-center gap-1.5">
          <ThemeToggle />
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
            <Button onClick={() => navigate("/login")} className="rounded-xl px-4 font-bold">
              دخول
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}

// ─── النافيغيشن السفلي (موبايل) ──────────────────────────

function BottomNav() {
  const { route, navigate } = useRouter();
  const { user } = useAuth();
  const activeKey = route.segments[0] ?? "";

  const items = [
    ...NAV_ITEMS.map((i) => ({ ...i })),
    { href: user ? "/my-results" : "/login", label: "حسابي", icon: UserIcon, key: "my-results" },
  ];

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-background/95 backdrop-blur-md md:hidden"
      aria-label="التنقل السفلي"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5 pb-safe">
        {items.map((item) => {
          const isActive = activeKey === item.key || (item.key === "" && activeKey === "");
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              onClick={() => navigate(item.href)}
              className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-1 py-2 text-[11px] font-bold transition-colors ${
                isActive ? "text-primary" : "text-muted-foreground"
              }`}
              aria-current={isActive ? "page" : undefined}
            >
              <span
                className={`flex h-8 w-12 items-center justify-center rounded-xl transition-colors ${
                  isActive ? "bg-primary/12" : ""
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? "stroke-[2.5]" : ""}`} />
              </span>
              {item.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

// ─── الفوتر (ديسكتوب) ────────────────────────────────────

function Footer() {
  return (
    <footer className="mt-auto hidden border-t border-border/70 bg-card/60 md:block">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-6 py-6 text-sm text-muted-foreground sm:flex-row">
        <div className="flex items-center gap-2.5">
          <Logo size={32} />
          <div className="leading-tight">
            <p className="font-extrabold text-foreground">{APP_NAME}</p>
            <p className="text-xs">تسقط الدراسة؟ إحنا لأ 😴📚</p>
          </div>
        </div>
        <p className="flex items-center gap-1.5 text-xs">
          صُنع بـ <Heart className="h-3.5 w-3.5 fill-primary text-primary" /> لأعضاء المجموعة
        </p>
      </div>
    </footer>
  );
}

// ─── الهيكل الكامل ───────────────────────────────────────

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-4 sm:px-6 md:pb-12 md:pt-8">
        {children}
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
}
