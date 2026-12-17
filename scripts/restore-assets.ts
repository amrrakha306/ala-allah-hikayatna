// ═══════════════════════════════════════════════════════
// استرجاع الملفات الثنائية والكبيرة بعد الاستنساخ من GitHub
// Usage: bun run scripts/restore-assets.ts
//
// ليه؟ ملفات الصور والأيقونات وقفل الحزم كبيرة الحجم ولا يمكن
// رفعها كنص عبر واجهة الـ API — فاتخزنت مضغوطة (gzip + base64)
// مقسمة لأجزاء صغيرة (120 سطر لكل جزء) في مجلد .assets، وهذا
// السكريبت يجمّع الأجزاء ويرجعها مكانها ويولد الأيقونات.
// ═══════════════════════════════════════════════════════
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "fs";
import { join } from "path";
import { gunzipSync } from "zlib";
import { generateIcons } from "./generate-icons";

const ROOT = process.cwd();
const ASSETS = join(ROOT, ".assets");

/**
 * يجمع كل أجزاء أصل واحد (مثل bun.lock.gz.b64.001 .. .NNN)
 * بترتيبها الأبجدي (الأرقام بصفر بادئ فالترتيب صحيح)، يزيل
 * المسافات والأسطر، ويفك base64 إلى Buffer.
 */
function joinParts(prefix: string): Buffer {
  const parts = readdirSync(ASSETS)
    .filter((f) => f.startsWith(prefix) && /^\d+$/.test(f.slice(prefix.length)))
    .sort();
  if (parts.length === 0) {
    throw new Error(`مفيش أجزاء تبدأ بـ ${prefix} في مجلد .assets`);
  }
  const full = parts.map((p) => readFileSync(join(ASSETS, p), "utf8")).join("");
  return Buffer.from(full.replace(/\s+/g, ""), "base64");
}

function main() {
  if (!existsSync(ASSETS)) {
    console.error("مجلد .assets غير موجود — تأكد إنك داخل جذر المشروع");
    process.exit(1);
  }

  // 1) صورة الجروب: المصدر الأصلي + الماسكوت (نفس البايتات)
  // اختيارية: لو الأجزاء مش موجودة، بنكمل باللي موجود في public/mascot.jpg
  mkdirSync(join(ROOT, "upload"), { recursive: true });
  mkdirSync(join(ROOT, "public"), { recursive: true });
  try {
    const mascot = joinParts("mascot.jpg.b64.");
    writeFileSync(join(ROOT, "upload", "صورة الجروب.jpg"), mascot);
    writeFileSync(join(ROOT, "public", "mascot.jpg"), mascot);
    console.log("OK صورة الجروب + mascot.jpg");
  } catch {
    console.log("ملاحظة: مفيش أجزاء لصورة الجروب — هستخدم public/mascot.jpg الموجود");
  }

  // 2) قالب الأسئلة القديم (مرجع صيغة الامتحانات)
  try {
    const quiz = gunzipSync(joinParts("quiz-template.txt.gz.b64."));
    writeFileSync(join(ROOT, "upload", "QUIZ_TEMPLATE_FULL.txt"), quiz);
    console.log("OK QUIZ_TEMPLATE_FULL.txt");
  } catch {
    console.log("ملاحظة: مفيش أجزاء لقالب الأسئلة — اتخطى");
  }

  // 3) قفل الحزم bun.lock (مقسم لأجزاء لأنه كبير)
  const lockParts = readdirSync(ASSETS)
    .filter((f) => f.startsWith("bun.lock.gz.b64."));
  if (lockParts.length > 0) {
    try {
      const lock = gunzipSync(joinParts("bun.lock.gz.b64."));
      writeFileSync(join(ROOT, "bun.lock"), lock);
      console.log(`OK bun.lock (${lockParts.length} أجزاء)`);
    } catch {
      console.warn(
        `تحذير: أجزاء bun.lock (${lockParts.length}) ناقصة أو تالفة — اتخطيت، وهيتعمل تلقائيًا مع bun install`
      );
    }
  } else {
    console.log("ملاحظة: مفيش أجزاء bun.lock — هيتعمل تلقائيًا مع bun install");
  }

  console.log("تم استرجاع كل الملفات بنجاح ✅");
}

main();

// 4) توليد كل أيقونات PWA من صورة الجروب (لو المصدر متاح)
if (existsSync(join(ROOT, "public", "mascot.jpg"))) {
  generateIcons().catch((e) => {
    console.error(e);
    process.exit(1);
  });
} else {
  console.log("ملاحظة: public/mascot.jpg مش موجود — مفيش أيقونات جديدة");
}
