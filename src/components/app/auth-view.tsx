"use client";

// ═══════════════════════════════════════════════════════
// صفحة الدخول / حساب جديد — شاشة مقسومة 55/45
// يمين: الفورم على الكريمي · شمال: بانل غامق بالقطة والأرقام
// ═══════════════════════════════════════════════════════

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, LogIn, UserPlus, Loader2, Eye, EyeOff, Mail, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { APP_NAME, Logo } from "@/components/app/app-shell";
import { EASE_SOFT, Float } from "@/components/app/motion";
import { CatFace, type CatMood } from "@/components/app/cat-face";
import { Polaroid } from "@/components/app/three-d";
import { CATALOG_COUNTS } from "@/data";
import { useAuth } from "@/components/app/providers";
import { useRouter } from "@/components/app/router";
import { useToast } from "@/hooks/use-toast";
import type { PublicUser } from "@/lib/types";
import type { AuthSuccessOptions } from "@/components/app/providers";

interface PublicStats {
  exams: number;
  lectures: number;
  students: number;
}

export function AuthView() {
  const { login, register } = useAuth();
  const { route, navigate } = useRouter();
  const { toast } = useToast();

  const [mode, setMode] = useState<"login" | "register">(
    route.query.get("mode") === "register" ? "register" : "login"
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; email?: string; password?: string }>({});
  const [busy, setBusy] = useState(false);
  const [catMood, setCatMood] = useState<CatMood>("idle");
  const [googleEnabled, setGoogleEnabled] = useState(false);
  const [stats, setStats] = useState<PublicStats | null>(null);

  const [showPassword, setShowPassword] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotBusy, setForgotBusy] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);

  useEffect(() => {
    let cancelled = false;
    // النسخة الثابتة بدون API: مفيش مزود جوجل ولا أرقام من السيرفر
    if (process.env.NEXT_PUBLIC_DEMO !== "1") {
      fetch("/api/auth/providers", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : { google: false }))
        .then((d) => {
          if (!cancelled) setGoogleEnabled(Boolean(d.google));
        })
        .catch(() => undefined);
    }
    if (process.env.NEXT_PUBLIC_DEMO !== "1") {
      fetch("/api/public/stats", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (!cancelled && d) setStats(d);
        })
        .catch(() => undefined);
    }
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const googleError = route.query.get("googleError");
    if (googleError) setError(googleError);
  }, [route.query]);

  // القطة تغطي عينيها بكفيها وقت كتابة الباسورد، وتنزّلهم لو الباسورد ظاهر
  useEffect(() => {
    setCatMood((mood) => {
      if (mood === "wrong" || mood === "happy") return mood;
      return passwordFocused && !showPassword ? "covering" : "idle";
    });
  }, [passwordFocused, showPassword]);

  function validate() {
    const next: { name?: string; email?: string; password?: string } = {};
    if (mode === "register" && name.trim().length < 2) next.name = "اكتب اسمك (حرفين على الأقل)";
    if (!email.trim()) next.email = "اكتب إيميلك";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = "الإيميل مش مظبوط";
    if (!password) next.password = "اكتب كلمة السر";
    else if (mode === "register" && password.length < 6) next.password = "كلمة السر 6 حروف على الأقل";
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    if (!validate()) return;
    setBusy(true);
    setCatMood("idle");
    try {
      const nextPath = route.query.get("next") || "/";
      const success: AuthSuccessOptions = {
        onSuccess: () => setCatMood("happy"),
        delayUserMs: 750,
      };
      let user: PublicUser;
      if (mode === "login") {
        user = await login(email, password, success);
        toast({ title: `أهلًا يا ${user.name}` });
      } else {
        user = await register(name, email, password, success);
        toast({ title: `تم التسجيل! أهلًا بيك يا ${user.name}` });
      }
      navigate(nextPath);
    } catch (err) {
      setError(err instanceof Error ? err.message : "حصل خطأ — جرّب تاني");
      setCatMood("wrong");
      setTimeout(() => setCatMood("idle"), 1600);
    } finally {
      setBusy(false);
    }
  }

  async function handleForgot() {
    if (forgotBusy) return;
    setForgotBusy(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "حصل خطأ — جرّب تاني");
      setForgotSent(true);
    } catch (err) {
      toast({
        title: err instanceof Error ? err.message : "حصل خطأ",
        variant: "destructive",
      });
    } finally {
      setForgotBusy(false);
    }
  }

  function openForgot() {
    setForgotEmail(email);
    setForgotSent(false);
    setForgotOpen(true);
  }

  const numbers =
    process.env.NEXT_PUBLIC_DEMO === "1"
      ? [
          { value: CATALOG_COUNTS.exams, label: "امتحان" },
          { value: CATALOG_COUNTS.lectures, label: "محاضرة" },
          { value: CATALOG_COUNTS.summaries, label: "ملخص" },
        ]
      : [
          { value: stats?.exams, label: "امتحان" },
          { value: stats?.lectures, label: "محاضرة" },
          { value: stats?.students, label: "طالب" },
        ];

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F2EA] lg:grid lg:min-h-screen lg:grid-cols-[55fr_45fr]">
      {/* ═══ جهة الفورم (يمين) ═══ */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EASE_SOFT }}
        className="relative overflow-hidden flex flex-col px-5 pb-10 pt-5 sm:px-8 lg:min-h-screen lg:justify-center lg:py-10"
        style={{ ["--field-bg" as string]: "#F7F2EA" }}
      >
        {/* هالات دافية خلف المحتوى */}
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <span className="absolute -top-32 -end-24 h-[420px] w-[420px] rounded-full bg-[#E2B574]/14 blur-[110px]" />
          <span className="absolute -bottom-32 -start-28 h-[380px] w-[380px] rounded-full bg-[#8B7355]/12 blur-[110px]" />
          <span className="ring-soft absolute -top-10 -start-16 h-52 w-52" />
        </div>
        {/* اللوجو + رجوع */}
        <div className="relative mx-auto flex w-full max-w-[380px] items-center justify-between">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="flex items-center gap-2.5 rounded-xl text-start"
            aria-label="رجوع للرئيسية"
          >
            <Logo size={56} />
            <span className="flex flex-col leading-tight">
              <span className="font-display-ar text-base text-[#1A1310]">{APP_NAME}</span>
              <span className="text-[11px] font-medium text-[#6B615D]">امتحانات • محاضرات • ملخصات</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-[#6B615D] hover:text-[#2A211B]"
          >
            <ArrowLeft className="h-4 w-4" /> رجوع
          </button>
        </div>

        <div className="stagger-children mx-auto mt-8 w-full max-w-[380px]">
          {/* القطة فوق الفورم — بهالة دافية وراها */}
          <div className="relative mb-4 flex justify-center">
            <span
              aria-hidden
              className="pointer-events-none absolute -top-6 h-[160px] w-[200px] bg-[radial-gradient(closest-side,rgba(201,150,79,0.16),rgba(201,150,79,0.04)_55%,transparent)]"
            />
            <Float amount={4} duration={6}>
              <CatFace
                state={catMood}
                className="relative h-[92px] w-[112px] drop-shadow-[0_12px_20px_rgba(42,33,27,0.16)] sm:h-[104px] sm:w-[128px]"
              />
            </Float>
          </div>

          <div className="mb-5 text-center">
            <h1 className="font-display-ar text-[26px] leading-tight text-[#1A1310] sm:text-[28px]">
              {mode === "login" ? "يلا ندخل نذاكر" : "اعمل حسابك في دقيقة"}
            </h1>
            <p className="mt-1.5 text-sm text-[#6B615D]">
              {mode === "login"
                ? "الامتحانات والمحاضرات والملخصات مستنياك."
                : "الإيميل وكلمة سر، وتبدأ على طول."}
            </p>
          </div>

          <div className="relative mb-5 rounded-[24px] border border-[#e6dccb] bg-white p-5 shadow-[0_1px_0_rgba(255,255,255,0.8)_inset,0_2px_4px_rgba(42,33,27,0.04),0_28px_54px_-36px_rgba(42,33,27,0.4)] sm:p-6">
          {googleEnabled && (
            <>
              <a href="/api/auth/google" className="block">
                <Button
                  type="button"
                  variant="outline"
                  className="h-[52px] w-full gap-2 rounded-xl border-[#E3D9C9] bg-white text-base font-bold text-[#2A211B] hover:bg-[#FFFCF7] dark:border-[#E3D9C9] dark:bg-white dark:text-[#2A211B] dark:hover:bg-[#FFFCF7]"
                >
                  <GoogleIcon />
                  الدخول بحساب جوجل
                </Button>
              </a>
              <div className="my-4 flex items-center gap-3 text-xs font-semibold text-[#6B615D]">
                <span className="h-px flex-1 bg-[#E3D9C9]" />
                أو بالإيميل
                <span className="h-px flex-1 bg-[#E3D9C9]" />
              </div>
            </>
          )}

          <Tabs
            value={mode}
            onValueChange={(v) => {
              setMode(v as "login" | "register");
              setError(null);
              setFieldErrors({});
              setCatMood("idle");
            }}
          >
                          <TabsList className="grid h-11 w-full grid-cols-2 rounded-xl bg-[#efe6d8] p-1 dark:bg-[#efe6d8]">
              <TabsTrigger
                value="login"
                className="h-10 gap-1.5 rounded-lg font-bold text-[#6B615D] data-[state=active]:bg-white data-[state=active]:text-[#2A211B] dark:text-[#6B615D] dark:data-[state=active]:bg-white dark:data-[state=active]:text-[#2A211B]"
              >
                <LogIn className="h-4 w-4" /> دخول
              </TabsTrigger>
              <TabsTrigger
                value="register"
                className="h-10 gap-1.5 rounded-lg font-bold text-[#6B615D] data-[state=active]:bg-white data-[state=active]:text-[#2A211B]"
              >
                <UserPlus className="h-4 w-4" /> حساب جديد
              </TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="mt-5">
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <FloatingField
                  id="email"
                  label="الإيميل"
                  type="email"
                  dir="ltr"
                  autoComplete="email"
                  value={email}
                  onChange={(v) => {
                    setEmail(v);
                    setFieldErrors((f) => ({ ...f, email: undefined }));
                  }}
                  error={fieldErrors.email}
                />
                <FloatingField
                  id="password"
                  label="كلمة السر"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(v) => {
                    setPassword(v);
                    setFieldErrors((f) => ({ ...f, password: undefined }));
                  }}
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setPasswordFocused(false)}
                  error={fieldErrors.password}
                  trailing={<PasswordToggle shown={showPassword} onToggle={() => setShowPassword((v) => !v)} />}
                />
                <div className="flex justify-start">
                  <button
                    type="button"
                    onClick={openForgot}
                    className="rounded-lg text-xs font-bold text-[#6B5642] underline-offset-4 hover:underline"
                  >
                    نسيت كلمة السر؟
                  </button>
                </div>

                {error && <AuthError message={error} />}
                <SubmitButton busy={busy} label="يلا ندخل" icon={<LogIn className="h-5 w-5" />} />
              </form>
            </TabsContent>

            <TabsContent value="register" className="mt-5">
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <FloatingField
                  id="name"
                  label="اسمك"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(v) => {
                    setName(v);
                    setFieldErrors((f) => ({ ...f, name: undefined }));
                  }}
                  error={fieldErrors.name}
                />
                <FloatingField
                  id="reg-email"
                  label="الإيميل"
                  type="email"
                  dir="ltr"
                  autoComplete="email"
                  value={email}
                  onChange={(v) => {
                    setEmail(v);
                    setFieldErrors((f) => ({ ...f, email: undefined }));
                  }}
                  error={fieldErrors.email}
                />
                <FloatingField
                  id="reg-password"
                  label="كلمة السر (6 حروف على الأقل)"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={password}
                  onChange={(v) => {
                    setPassword(v);
                    setFieldErrors((f) => ({ ...f, password: undefined }));
                  }}
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setPasswordFocused(false)}
                  error={fieldErrors.password}
                  trailing={<PasswordToggle shown={showPassword} onToggle={() => setShowPassword((v) => !v)} />}
                />
                {error && <AuthError message={error} />}
                <SubmitButton busy={busy} label="اعمل حسابي" icon={<UserPlus className="h-5 w-5" />} />
              </form>
            </TabsContent>
          </Tabs>
          </div>

          <p className="mt-5 text-center text-[11px] leading-relaxed text-[#6B615D]">
            بالتسجيل انت موافق على{" "}
            <button
              type="button"
              onClick={() => navigate("/terms")}
              className="font-bold text-[#2A211B] underline underline-offset-4"
            >
              شروط الاستخدام
            </button>{" "}
            و{" "}
            <button
              type="button"
              onClick={() => navigate("/privacy")}
              className="font-bold text-[#2A211B] underline underline-offset-4"
            >
              سياسة الخصوصية
            </button>
          </p>
        </div>
      </motion.div>

      {/* ═══ البانل الغامق (شمال) ═══ */}
      <motion.aside
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="hero-stage relative order-first mx-3 mb-5 overflow-hidden rounded-[24px] px-5 py-6 text-[#F7F2EA] sm:mx-4 lg:m-4 lg:ms-0 lg:flex lg:min-h-[calc(100vh-2rem)] lg:flex-col lg:justify-center lg:px-12 lg:py-14"
        aria-label="عن المنصة"
      >
        <span aria-hidden className="hero-glow -top-24 end-[-10%] h-72 w-72 bg-[#E2B574]/24" />
        <span aria-hidden className="hero-glow bottom-[-25%] start-[-10%] h-80 w-80 bg-[#8B7355]/34" />
        <span aria-hidden className="ring-soft ring-soft-gold absolute -end-20 -top-20 h-72 w-72" />
        <span aria-hidden className="ring-soft ring-soft-gold absolute -bottom-24 -start-16 h-80 w-80 opacity-70" />

        <div className="relative z-10 mx-auto flex w-full max-w-[420px] items-center gap-5 lg:flex-col lg:gap-9 lg:text-center">
          <Polaroid className="w-[104px] shrink-0 -rotate-[4deg] sm:w-[124px] lg:w-[190px]" />
          <div className="min-w-0 lg:space-y-8">
            <div className="space-y-2.5">
              <p className="eyebrow !text-[#e2b574]">على الله حكايتنا</p>
              <p className="font-display-ar text-[17px] font-bold leading-snug text-[#fbf6ec] sm:text-[20px] lg:text-[30px] lg:leading-[1.35]">
                مذاكرة جماعية على أصولها — امتحانات، محاضرات، وملخصات في مكان واحد.
              </p>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-4 text-center lg:mt-0 lg:gap-4 lg:pt-8">
              {numbers.map((n) => (
                <div key={n.label}>
                  <p className="font-display-ar text-lg font-black text-[#fbf6ec] tabular-nums lg:text-[28px]">
                    {n.value === undefined ? "—" : n.value}
                  </p>
                  <p className="mt-0.5 text-[10.5px] font-semibold text-[#f7f2ea]/60 lg:mt-1 lg:text-xs">{n.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.aside>

      {/* نافذة نسيت كلمة السر */}
      <AlertDialog open={forgotOpen} onOpenChange={setForgotOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>نسيت كلمة السر؟</AlertDialogTitle>
            <AlertDialogDescription>
              اكتب إيميلك وهنبعتلك رابط لإعادة تعيين كلمة السر.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {forgotSent ? (
            <Alert className="border-[#4C7A3F]/30 bg-[#4C7A3F]/10">
              <Mail className="h-4 w-4 text-[#4C7A3F]" />
              <AlertDescription className="text-sm font-semibold">
                لو الإيميل مسجل عندنا، هيوصلك رابط إعادة التعيين خلال دقيقة. راجع صندوق الوارد
                والسبام.
              </AlertDescription>
            </Alert>
          ) : (
            <div className="space-y-1.5">
              <label htmlFor="forgot-email" className="text-sm font-bold">
                الإيميل
              </label>
              <Input
                id="forgot-email"
                type="email"
                dir="ltr"
                inputMode="email"
                placeholder="you@example.com"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                className="h-[52px] rounded-xl border-[#E3D9C9] text-start"
              />
            </div>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel className="h-11 font-bold">إلغاء</AlertDialogCancel>
            {!forgotSent && (
              <AlertDialogAction
                onClick={(e) => {
                  e.preventDefault();
                  handleForgot();
                }}
                disabled={forgotBusy || !forgotEmail.trim()}
                className="h-11 gap-1.5 font-bold"
              >
                {forgotBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                ابعت الرابط
              </AlertDialogAction>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ─── خانة بليبل عائم ورسالة خطأ تحتها ──────────────────

function FloatingField({
  id,
  label,
  type,
  dir,
  autoComplete,
  value,
  onChange,
  onFocus,
  onBlur,
  error,
  trailing,
}: {
  id: string;
  label: string;
  type: string;
  dir?: "ltr" | "rtl";
  autoComplete?: string;
  value: string;
  onChange: (v: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  error?: string;
  trailing?: React.ReactNode;
}) {
  const [focused, setFocused] = useState(false);
  const floated = focused || value.length > 0;

  return (
    <div className="space-y-1">
      <div className="relative">
        <Input
          id={id}
          type={type}
          dir={dir}
          inputMode={type === "email" ? "email" : undefined}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => {
            setFocused(true);
            onFocus?.();
          }}
          onBlur={() => {
            setFocused(false);
            onBlur?.();
          }}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`h-[52px] rounded-xl border-[#E3D9C9] bg-white pb-1.5 pt-5 text-[15px] text-[#2A211B] shadow-none transition-colors focus:border-[#6B5642] focus-visible:ring-2 focus-visible:ring-[#6B5642]/30 dark:border-[#E3D9C9] dark:bg-white dark:text-[#2A211B] dark:placeholder:text-[#6B615D] ${
            trailing ? "pe-12" : ""
          } ${dir === "ltr" ? "text-start" : ""} ${error ? "border-[#A53C34]" : ""}`}
        />
        <label
          htmlFor={id}
          className={`pointer-events-none absolute inset-inline-start-3.5 bg-white px-1 font-semibold transition-all duration-150 dark:bg-white ${
            floated
              ? "top-0 -translate-y-1/2 text-[11px] text-[#6B5642]"
              : "top-1/2 -translate-y-1/2 text-sm text-[#6B615D]"
          }`}
          style={{ insetInlineStart: 14 }}
        >
          {label}
        </label>
        {trailing && <div className="absolute end-1.5 top-1/2 -translate-y-1/2">{trailing}</div>}
      </div>
      {error && (
        <p id={`${id}-error`} className="flex items-center gap-1 text-xs font-semibold text-[#A53C34]">
          <AlertCircle className="h-3.5 w-3.5" /> {error}
        </p>
      )}
    </div>
  );
}

function PasswordToggle({ shown, onToggle }: { shown: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onToggle}
      className="flex h-10 w-10 items-center justify-center rounded-lg text-[#6B615D] transition-colors hover:bg-[#EFE6D8] hover:text-[#2A211B]"
      aria-label={shown ? "إخفاء كلمة السر" : "إظهار كلمة السر"}
    >
      {shown ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
    </button>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
      <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.81Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.08 7.94-2.92l-3.88-3c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.29v3.09A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.29 14.28a7.2 7.2 0 0 1 0-4.56V6.63H1.29a12 12 0 0 0 0 10.74l4-3.09Z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.44-3.44A11.96 11.96 0 0 0 12 0 12 12 0 0 0 1.29 6.63l4 3.09C6.23 6.86 8.88 4.75 12 4.75Z" />
    </svg>
  );
}

function AuthError({ message }: { message: string }) {
  return (
    <Alert variant="destructive" className="py-2.5">
      <AlertDescription className="font-semibold">{message}</AlertDescription>
    </Alert>
  );
}

function SubmitButton({
  busy,
  label,
  icon,
}: {
  busy: boolean;
  label: string;
  icon: React.ReactNode;
}) {
  return (
    <Button
      type="submit"
      disabled={busy}
      className="h-[52px] w-full gap-2 rounded-xl bg-primary text-base font-black text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_14px_26px_-14px_rgba(42,33,27,0.5)] hover:bg-primary/92"
    >
      {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : icon}
      {label}
    </Button>
  );
}
