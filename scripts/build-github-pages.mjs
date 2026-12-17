// ═══════════════════════════════════════════════════════
// بناء نسخة ثابتة للنشر على GitHub Pages
// - بيشيل مجلد الـ API مؤقتًا لأن static export مش بيدعمه
// - البناء بيطلع في out/ بمسار /ala-allah-hikayatna
// ═══════════════════════════════════════════════════════

import { existsSync, renameSync, cpSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";

const API_DIR = "src/app/api";
const BACKUP_DIR = ".pages-api-backup";

if (existsSync(BACKUP_DIR)) rmSync(BACKUP_DIR, { recursive: true, force: true });
if (existsSync("out")) rmSync("out", { recursive: true, force: true });
if (existsSync(API_DIR)) renameSync(API_DIR, BACKUP_DIR);

let status = 1;
try {
  const result = spawnSync("bunx", ["next", "build"], {
    stdio: "inherit",
    env: { ...process.env, GITHUB_PAGES: "1" },
  });
  status = result.status ?? 1;
} finally {
  if (existsSync(BACKUP_DIR)) renameSync(BACKUP_DIR, API_DIR);
}

if (status !== 0) process.exit(status);

// GitHub Pages بيستخدم 404.html لأي مسار مش موجود
if (existsSync("out/index.html")) cpSync("out/index.html", "out/404.html");
console.log("GitHub Pages build ready in out/");
