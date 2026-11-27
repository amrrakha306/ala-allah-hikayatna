"use client";

// ═══════════════════════════════════════════════════════
// راوتر هاش خفيف (SPA داخل مسار / واحد)
// أمثلة: #/exams  |  #/exam/123/take  |  #/admin/results
//
// ملاحظة مهمة: نبدأ دائمًا بمسار السيرفر "/" ثم نقرأ الهاش
// الفعلي بعد التركيب (mount) — النمط الرسمي لتجنب hydration
// mismatch مع الروابط العميقة (deeplinks).
// ═══════════════════════════════════════════════════════

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export interface RouteInfo {
  /** المسار الكامل مثل "/exam/123/take" */
  path: string;
  /** أجزاء المسار ["exam", "123", "take"] */
  segments: string[];
  /** بارامترات الاستعلام */
  query: URLSearchParams;
}

function parseHash(hash: string): RouteInfo {
  const raw = hash.replace(/^#/, "");
  const [pathPart, queryPart] = raw.split("?");
  let path = pathPart || "/";
  if (!path.startsWith("/")) path = `/${path}`;
  return {
    path,
    segments: path.split("/").filter(Boolean),
    query: new URLSearchParams(queryPart ?? ""),
  };
}

interface RouterContextValue {
  route: RouteInfo;
  navigate: (to: string, opts?: { replace?: boolean }) => void;
  back: () => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

export function useRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error("useRouter لازم يتستخدم جوه RouterProvider");
  return ctx;
}

export function RouterProvider({ children }: { children: ReactNode }) {
  // الحالة الأولية مطابقة للسيرفر دائمًا
  const [hash, setHash] = useState<string>("#/");

  useEffect(() => {
    const update = () => setHash(window.location.hash || "#/");
    window.addEventListener("hashchange", update);

    // أول تحميل: لو مفيش هاش → طبّقه كأنه الجذر
    if (!window.location.hash) {
      window.history.replaceState(null, "", "#/");
    }
    // قراءة الهاش الفعلي بعد التركيب (deeplink)
    update();

    return () => window.removeEventListener("hashchange", update);
  }, []);

  // تمرير لأعلى عند تغيير المسار
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [hash]);

  const route = useMemo(() => parseHash(hash), [hash]);

  const navigate = useCallback((to: string, opts?: { replace?: boolean }) => {
    const target = to.startsWith("#") ? to : `#${to.startsWith("/") ? to : `/${to}`}`;
    const current = window.location.hash || "#/";
    if (current === target) return;
    if (opts?.replace) {
      window.history.replaceState(null, "", target);
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    } else {
      window.location.hash = target; // بيطلّق hashchange
    }
  }, []);

  const back = useCallback(() => {
    window.history.back();
  }, []);

  const value = useMemo(() => ({ route, navigate, back }), [route, navigate, back]);

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}
