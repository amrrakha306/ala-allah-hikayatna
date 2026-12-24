"use client";

// ═══════════════════════════════════════════════════════
// مزودات التطبيق: الثيم + TanStack Query + حالة المصادقة + SW
// ═══════════════════════════════════════════════════════

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { ThemeProvider } from "next-themes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { PublicUser } from "@/lib/types";

// النسخة الثابتة (GitHub Pages) مفيش فيها API — مفيش جلسة تسجيل
const DEMO = process.env.NEXT_PUBLIC_DEMO === "1";

// ─── عميل TanStack Query ─────────────────────────────────

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30 * 1000,
        retry: 1,
        refetchOnWindowFocus: false,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined = undefined;
function getQueryClient() {
  if (!browserQueryClient) browserQueryClient = makeQueryClient();
  return browserQueryClient;
}

// ─── سياق المصادقة ───────────────────────────────────────

/** خيارات بعد نجاح الطلب: نقدر نأخر تحديث حالة الدخول شوية (للأنيميشن) */
export interface AuthSuccessOptions {
  onSuccess?: () => void;
  delayUserMs?: number;
}

interface AuthContextValue {
  user: PublicUser | null;
  loading: boolean;
  login: (email: string, password: string, opts?: AuthSuccessOptions) => Promise<PublicUser>;
  register: (name: string, email: string, password: string, opts?: AuthSuccessOptions) => Promise<PublicUser>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth لازم يتستخدم جوه AuthProvider");
  return ctx;
}

function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(!DEMO);

  const refresh = useCallback(async () => {
    if (DEMO) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      const data = await res.json();
      setUser(data.user ?? null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = useCallback(
    async (email: string, password: string, opts?: AuthSuccessOptions) => {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "حصل خطأ في تسجيل الدخول");
      // نأخر تفعيل الجلسة لو طالبين أنيميشن نجاح
      opts?.onSuccess?.();
      if (opts?.delayUserMs) await new Promise((r) => setTimeout(r, opts.delayUserMs));
      setUser(data.user);
      return data.user as PublicUser;
    },
    []
  );

  const register = useCallback(
    async (name: string, email: string, password: string, opts?: AuthSuccessOptions) => {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "حصل خطأ في التسجيل");
      opts?.onSuccess?.();
      if (opts?.delayUserMs) await new Promise((r) => setTimeout(r, opts.delayUserMs));
      setUser(data.user);
      return data.user as PublicUser;
    },
    []
  );

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

// ─── تسجيل الـ Service Worker (PWA) ──────────────────────

function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    if (!window.location.protocol.startsWith("http")) return;
    const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
    navigator.serviceWorker
      .register(`${base}/sw.js`, { scope: `${base}/` })
      .catch((err) => {
        console.warn("SW registration failed:", err);
      });
  }, []);
  return null;
}

// ─── المزود الرئيسي ──────────────────────────────────────

export function Providers({ children }: { children: ReactNode }) {
  const queryClient = getQueryClient();
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
        <AuthProvider>
          <ServiceWorkerRegistrar />
          {children}
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
