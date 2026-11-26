// ═══════════════════════════════════════════════════════
// استرجاع الملفات الثنائية والكبيرة بعد الاستنساخ من GitHub
// Usage: bun run scripts/restore-assets.ts
//
// ليه؟ ملفات الصور والأيقونات وقفل الحزم كبيرة الحجم ولا يمكن
// رفعها كنص عبر واجهة الـ API — فاتخزنت مضغوطة (gzip + base64)
// في مجلد .assets وهذا السكريبت يرجعها مكانها ويولد الأيقونات.
// ═══════════════════════════════════════════════════════
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "fs";
import { join } from "path";
import { gunzipSync } from "zlib";
import { generateIcons } from "./generate-icons";

const ROOT = process.cwd();
const ASSETS = join(ROOT, ".assets");

/** يقرأ ملف .b64 (سطور 76 حرف) ويفكه إلى Buffer */
function b64FileToBuf(p: string): Buffer {
  const raw = readFileSync(p, "utf8").replace(/\s+/g, "");
  return Buffer.from(raw, "base64");
}

function main() {
  if (!existsSync(ASSETS)) {
    console.error("مجلد .assets غير موجود — تأكد إنك داخل جذر المشروع");
    process.exit(1);
  }

  // 1) صورة الجروب: المصدر الأصلي + الماسكوت (نفس البايتات)
  const mascot = b64FileToBuf(join(ASSETS, "mascot.jpg.b64"));
  mkdirSync(join(ROOT, "upload"), { recursive: true });
  writeFileSync(join(ROOT, "upload", "صورة الجروب.jpg"), mascot);
  mkdirSync(join(ROOT, "public"), { recursive: true });
  writeFileSync(join(ROOT, "public", "mascot.jpg"), mascot);
  console.log("OK صورة الجروب + mascot.jpg");

  // 2) قالب الأسئلة القديم (مرجع صيغة الامتحانات)
  const quiz = gunzipSync(b64FileToBuf(join(ASSETS, "quiz-template.txt.gz.b64")));
  writeFileSync(join(ROOT, "upload", "QUIZ_TEMPLATE_FULL.txt"), quiz);
  console.log("OK QUIZ_TEMPLATE_FULL.txt");

  // 3) قفل الحزم bun.lock (مقسم لأجزاء لأنه كبير)
  const parts = readdirSync(ASSETS)
    .filter((f) => f.startsWith("bun.lock.gz.b64."))
    .sort();
  if (parts.length > 0) {
    const full = parts.map((p) => readFileSync(join(ASSETS, p), "utf8")).join("");
    const lock = gunzipSync(Buffer.from(full.replace(/\s+/g, ""), "base64"));
    writeFileSync(join(ROOT, "bun.lock"), lock);
    console.log(`OK bun.lock (${parts.length} أجزاء)`);
  } else {
    console.log("ملاحظة: مفيش أجزاء bun.lock — هيتعمل تلقائيًا مع bun install");
  }

  console.log("تم استرجاع كل الملفات بنجاح ✅");
}

main();

// 4) توليد كل أيقونات PWA من صورة الجروب
generateIcons().catch((e) => {
  console.error(e);
  process.exit(1);
});
