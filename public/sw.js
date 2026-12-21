// ═══════════════════════════════════════════════════════
// Service Worker — منصة "على الله حكايتنا 😴📚"
// استراتيجية: الشبكة أولًا، والكاش احتياطي عند انقطاع النت
// ═══════════════════════════════════════════════════════

const VERSION = "hikayatna-v4";
const STATIC_CACHE = `${VERSION}-static`;
const SHELL_CACHE = `${VERSION}-shell`;

// الأصول الأساسية للتثبيت (الأيقونات + الواجهة)
const PRECACHE = [
  "/",
  "/manifest.json",
  "/brand/mark.png",
  "/mascot.jpg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(PRECACHE).catch(() => undefined))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => !k.startsWith(VERSION))
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;

  // الـ API دايمًا من الشبكة (بيانات حية)
  if (new URL(request.url).pathname.startsWith("/api/")) return;

  // غير GET → تجاهل
  if (request.method !== "GET") return;

  // الشبكة أولًا مع الرجوع للكاش عند الفشل (أوفلاين)
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.status === 200 && response.type === "basic") {
          const url = new URL(request.url);
          const isCacheable =
            url.pathname === "/" ||
            url.pathname.startsWith("/_next/static/") ||
            url.pathname.startsWith("/icons/") ||
            url.pathname.startsWith("/uploads/") ||
            url.pathname === "/mascot.jpg" ||
            url.pathname === "/brand/mark.png" ||
            url.pathname === "/manifest.json";
          if (isCacheable) {
            const clone = response.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put(request, clone));
          }
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        // صفحة الواجهة كاحتياطي أخير للتنقل
        if (request.mode === "navigate") {
          const shell = await caches.match("/");
          if (shell) return shell;
        }
        return new Response("أوفلاين — مفيش نت", {
          status: 503,
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        });
      })
  );
});
