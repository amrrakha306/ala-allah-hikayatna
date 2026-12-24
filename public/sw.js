// ═══════════════════════════════════════════════════════
// Service Worker — منصة "على الله حكايتنا 😴📚"
// بيشتغل تحت أي بادئة (مثل /ala-allah-hikayatna على GitHub Pages)
// استراتيجية: الشبكة أولًا، والكاش احتياطي عند انقطاع النت
// ═══════════════════════════════════════════════════════

const VERSION = "hikayatna-v5";
const BASE = new URL(self.registration.scope).pathname.replace(/\/$/, "");
const STATIC_CACHE = `${VERSION}-static`;
const SHELL_CACHE = `${VERSION}-shell`;

// الأصول الأساسية للتثبيت
const PRECACHE = [
  `${BASE}/`,
  `${BASE}/index.html`,
  `${BASE}/manifest.json`,
  `${BASE}/brand/mark.png`,
  `${BASE}/mascot.jpg`,
  `${BASE}/app-preview.png`,
  `${BASE}/icons/icon-192.png`,
  `${BASE}/icons/icon-512.png`,
  `${BASE}/icons/apple-touch-icon.png`,
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) =>
        Promise.allSettled(PRECACHE.map((url) => cache.add(url).catch(() => undefined)))
      )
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

function isCacheable(url, response) {
  if (!url.pathname.startsWith(`${BASE}/`) && url.pathname !== `${BASE}` && url.pathname !== `${BASE}/`) {
    return false;
  }
  const p = url.pathname;
  if (p === `${BASE}/` || p === `${BASE}/index.html`) return true;
  if (p.startsWith(`${BASE}/_next/static/`)) return true;
  if (p.startsWith(`${BASE}/icons/`)) return true;
  if (p.startsWith(`${BASE}/brand/`)) return true;
  if (p === `${BASE}/mascot.jpg` || p === `${BASE}/app-preview.png` || p === `${BASE}/manifest.json`) return true;
  if (p.startsWith(`${BASE}/uploads/`)) {
    // نخزن الملفات الحقيقية بس — لو السيرفر رجّع HTML يبقى الملف مش موجود
    const type = (response.headers.get("content-type") || "").toLowerCase();
    return type.includes("pdf");
  }
  return false;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  // الطلبات الخارجية (YouTube وغيره) تسيب الشبكة تتعامل معاها
  if (url.origin !== self.location.origin) return;
  // الـ API دايمًا من الشبكة (بيانات حية)
  if (url.pathname.startsWith(`${BASE}/api/`) || url.pathname.startsWith("/api/")) return;

  // الشبكة أولًا مع الرجوع للكاش عند الفشل (أوفلاين)
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.status === 200 && response.type === "basic" && isCacheable(url, response)) {
          const clone = response.clone();
          caches.open(STATIC_CACHE).then((cache) => cache.put(request, clone));
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        // صفحة الواجهة كاحتياطي أخير للتنقل
        if (request.mode === "navigate") {
          const shell =
            (await caches.match(`${BASE}/`)) || (await caches.match(`${BASE}/index.html`));
          if (shell) return shell;
        }
        return new Response("أوفلاين — مفيش نت", {
          status: 503,
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        });
      })
  );
});
