// ═══════════════════════════════════════════════════════
// سكريبت توليد أيقونات PWA من صورة الجروب (القطة الشهيرة 🐱)
// Usage: bun run scripts/generate-icons.ts
// المسارات نسبية من جذر المشروع — يعمل على أي جهاز بعد الاستنساخ
// ═══════════════════════════════════════════════════════
import sharp from "sharp";
import { mkdirSync, copyFileSync } from "fs";
import { join } from "path";

const ROOT = process.cwd();
const SRC = join(ROOT, "upload", "صورة الجروب.jpg");
const OUT = join(ROOT, "public");
const ICONS = join(OUT, "icons");

const bg = { r: 245, g: 240, b: 232 }; // كريمي #f5f0e8

async function makeIcon(size: number, name: string, paddingPercent = 0) {
  const pad = Math.round((size * paddingPercent) / 100);
  const inner = size - pad * 2;
  await sharp(SRC)
    .resize(inner, inner, { fit: "contain", background: bg })
    .extend({
      top: pad,
      bottom: pad,
      left: pad,
      right: pad,
      background: bg,
    })
    .png()
    .toFile(join(ICONS, name));
  console.log(`OK ${name} (${size}x${size})`);
}

export async function generateIcons() {
  mkdirSync(ICONS, { recursive: true });

  // الماسكوت الأصلي (يُستخدم في الهيدر وصفحة الدخول)
  copyFileSync(SRC, join(OUT, "mascot.jpg"));

  // أيقونات عادية
  await makeIcon(192, "icon-192.png");
  await makeIcon(512, "icon-512.png");
  // أيقونات maskable (هامش أمان 12%)
  await makeIcon(192, "icon-maskable-192.png", 12);
  await makeIcon(512, "icon-maskable-512.png", 12);
  // apple touch + favicon
  await makeIcon(180, "apple-touch-icon.png");
  await makeIcon(96, "favicon-96.png");
  await makeIcon(32, "favicon-32.png");
  console.log("تم توليد كل الأيقونات");
}

// التشغيل المباشر (وليس عند الاستيراد من restore-assets)
if (process.argv[1] && process.argv[1].endsWith("generate-icons.ts")) {
  generateIcons().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
