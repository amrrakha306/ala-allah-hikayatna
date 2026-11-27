"use client";

// ═══════════════════════════════════════════════════════
// صفحة الدخول / إنشاء حساب جديد
// ═══════════════════════════════════════════════════════

import { useState } from "react";
import { motion } from "framer-motion";
import { LogIn, UserPlus, Loader2, Sparkles, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Logo, APP_NAME } from "@/components/app/app-shell";
import { useAuth } from "@/components/app/providers";
import { useRouter } from "@/components/app/router";
import { useToast } from "@/hooks/use-toast";

export function AuthView() {
  const { login, register } = useAuth();
  const { route, navigate } = useRouter();
  const { toast } = useToast();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setBusy(true);
    try {
      const nextPath = route.query.get("next") || "/";
      if (mode === "login") {
        const user = await login(email, password);
        toast({ title: `أهلًا يا ${user.name} 👋` });
      } else {
        const user = await register(name, email, password);
        toast({ title: `تم التسجيل! أهلًا بيك يا ${user.name} 🎉` });
      }
      navigate(nextPath);
    } catch (err) {
      setError(err instanceof Error ? err.message : "حصل خطأ — جرّب تاني");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="hero-warm flex min-h-[70vh] items-center justify-center py-6">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        <Card className="border-border/80 shadow-xl shadow-primary/5">
          <CardHeader className="items-center space-y-3 pb-2 text-center">
            <Logo size={88} />
            <div className="space-y-1">
              <CardTitle className="text-2xl font-black">{APP_NAME}</CardTitle>
              <CardDescription className="flex items-center justify-center gap-1.5 text-sm font-medium">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                مذاكرة جماعية على أصولها — امتحانات ومحاضرات وملخصات
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <Tabs value={mode} onValueChange={(v) => { setMode(v as "login" | "register"); setError(null); }}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login" className="gap-1.5 font-bold">
                  <LogIn className="h-4 w-4" /> دخول
                </TabsTrigger>
                <TabsTrigger value="register" className="gap-1.5 font-bold">
                  <UserPlus className="h-4 w-4" /> حساب جديد
                </TabsTrigger>
              </TabsList>

              <TabsContent value="login" className="mt-4">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="font-bold">الإيميل</Label>
                    <Input
                      id="email"
                      type="email"
                      dir="ltr"
                      inputMode="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="h-12 rounded-xl text-start"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password" className="font-bold">كلمة السر</Label>
                    <Input
                      id="password"
                      type="password"
                      autoComplete="current-password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="h-12 rounded-xl"
                    />
                  </div>
                  {error && <AuthError message={error} />}
                  <SubmitButton busy={busy} label="يلا ندخل 🚀" />
                </form>
              </TabsContent>

              <TabsContent value="register" className="mt-4">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="font-bold">اسمك</Label>
                    <Input
                      id="name"
                      type="text"
                      autoComplete="name"
                      placeholder="مثال: عمرو راخا"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      minLength={2}
                      className="h-12 rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reg-email" className="font-bold">الإيميل</Label>
                    <Input
                      id="reg-email"
                      type="email"
                      dir="ltr"
                      inputMode="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="h-12 rounded-xl text-start"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reg-password" className="font-bold">كلمة السر</Label>
                    <Input
                      id="reg-password"
                      type="password"
                      autoComplete="new-password"
                      placeholder="6 حروف على الأقل"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      minLength={6}
                      className="h-12 rounded-xl"
                    />
                  </div>
                  {error && <AuthError message={error} />}
                  <SubmitButton busy={busy} label="اعمل حسابي ✨" />
                </form>
              </TabsContent>
            </Tabs>

            {/* حسابات للتجربة */}
            <Alert className="border-primary/25 bg-secondary/50">
              <Info className="h-4 w-4 text-primary" />
              <AlertDescription className="text-xs leading-relaxed text-secondary-foreground">
                <span className="font-bold">للتجربة السريعة:</span> أدمن{" "}
                <code dir="ltr" className="rounded bg-muted px-1 font-bold">admin@hikayatna.app / Admin@123</code> — طالب{" "}
                <code dir="ltr" className="rounded bg-muted px-1 font-bold">student@demo.com / Student@123</code>
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

function AuthError({ message }: { message: string }) {
  return (
    <Alert variant="destructive" className="py-2.5">
      <AlertDescription className="font-semibold">{message}</AlertDescription>
    </Alert>
  );
}

function SubmitButton({ busy, label }: { busy: boolean; label: string }) {
  return (
    <Button type="submit" disabled={busy} className="h-12 w-full rounded-xl text-base font-extrabold shadow-md">
      {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : label}
    </Button>
  );
}
