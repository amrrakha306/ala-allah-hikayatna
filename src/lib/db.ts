import { PrismaClient } from "@prisma/client";
import { existsSync, mkdirSync } from "fs";
import { dirname, isAbsolute, join, sep } from "path";

// ═══════════════════════════════════════════════════════
// مسار قاعدة SQLite:
// Prisma CLI بيحل المسار النسبي من مجلد prisma/، لكن الـ runtime
// (Next standalone) بيحله من مكان تاني. هنا بنحوّل المسار لمسار
// مطلق مرة واحدة، فالاتنين يشتغلوا على نفس الملف.
// ═══════════════════════════════════════════════════════

/**
 * جذر المشروع الحقيقي.
 * Next standalone بيغيّر cwd لمجلد .next/standalone، وده كان بيخلي السيرفر
 * يقرأ نسخة قاعدة بيانات جوه مخرجات البناء بدل الأصلية. بنطلع لفوق
 * لحد ما نلاقي prisma/schema.prisma.
 */
function findProjectRoot(): string {
  const cwd = process.cwd();

  // Next standalone بيغيّر cwd لمجلد .next/standalone (وفيه نسخة من المشروع كله)
  const marker = `${sep}.next${sep}standalone`;
  const idx = cwd.indexOf(marker);
  if (idx > 0) return cwd.slice(0, idx);

  // احتياطي: نطلع لفوق لحد أول مجلد فيه prisma/schema.prisma
  let dir = cwd;
  for (let i = 0; i < 5; i++) {
    if (existsSync(join(dir, "prisma", "schema.prisma"))) return dir;
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return cwd;
}

function resolveDatabaseUrl(): string | undefined {
  const raw = process.env.DATABASE_URL;
  if (!raw || !raw.startsWith("file:")) return raw;

  const rel = raw.slice("file:".length);
  if (isAbsolute(rel) || /^[A-Za-z]:[\\/]/.test(rel)) return raw;

  const root = findProjectRoot();
  const candidates = [join(root, rel), join(root, "prisma", rel)];
  const found = candidates.find((p) => existsSync(p)) ?? candidates[0];
  mkdirSync(dirname(found), { recursive: true });
  return `file:${found}`;
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasourceUrl: resolveDatabaseUrl(),
    log: process.env.NODE_ENV === "production" ? ["error"] : ["error", "warn"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
