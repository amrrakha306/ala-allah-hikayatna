"use client";

// ═══════════════════════════════════════════════════════
// صفحة إعادة تعيين كلمة السر — تفتح من رابط الإيميل
// ═══════════════════════════════════════════════════════

import { useState } from "react";
import { KeyRound, Loader2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useRouter } from "@/components/app/router";
import { useToast } from "@/hooks/use-toast";

export function ResetView() {
  const { route, navigate } = useRouter();
  const { toast } = useToast();
  const token = route.query.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);

    if (password.length < 6) {
      setError("كلمة السر لازم 6 حروف على الأقل");
      return;
    }
    if (password !== confirm) {
      setError("كلمتين السر مش متطابقين");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "حصل خطأ — جرّب تاني");
      toast({ title: "تم تغيير كلمة السر — سجّل دخول" });
      navigate("/login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "حصل خطأ — جرّب تاني");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-[70vh] items-center justify-center py-6">
      <Card className="w-full max-w-md rounded-2xl border-border/80 shadow-xl shadow-primary/5">
        <CardHeader className="space-y-1 text-center">
          <span className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-primary/12 text-primary">
            <KeyRound className="h-7 w-7" />
          </span>
          <CardTitle className="text-2xl font-black">كلمة سر جديدة</CardTitle>
          <CardDescription>اختار كلمة سر جديدة لحسابك</CardDescription>
        </CardHeader>

        <CardContent>
          {!token ? (
            <div className="space-y-4">
              <Alert variant="destructive">
                <AlertDescription className="font-semibold">
                  الرابط ناقص أو غير صالح — اطلب رابط جديد من صفحة الدخول.
                </AlertDescription>
              </Alert>
              <Button onClick={() => navigate("/login")} className="h-12 w-full rounded-xl font-bold">
                رجوع للدخول
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="new-password" className="font-bold">كلمة السر الجديدة</Label>
                <Input
                  id="new-password"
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
              <div className="space-y-2">
                <Label htmlFor="confirm-password" className="font-bold">أكد كلمة السر</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="اكتبها تاني"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                  minLength={6}
                  className="h-12 rounded-xl"
                />
              </div>

              {error && (
                <Alert variant="destructive" className="py-2.5">
                  <AlertDescription className="font-semibold">{error}</AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                disabled={busy}
                className="h-12 w-full gap-2 rounded-xl text-base font-extrabold shadow-md"
              >
                {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <KeyRound className="h-5 w-5" />}
                احفظ كلمة السر
              </Button>

              <button
                type="button"
                onClick={() => navigate("/login")}
                className="mx-auto flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> رجوع للدخول
              </button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
