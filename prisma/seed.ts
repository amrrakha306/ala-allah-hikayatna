// ═══════════════════════════════════════════════════════
// سكريبت البيانات الأولية: أدمن + طالب تجريبي + امتحانات + محاضرات
// Usage: bun run prisma/seed.ts
// ═══════════════════════════════════════════════════════

import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";
import { writeFileSync, mkdirSync, existsSync } from "fs";
import { join } from "path";

const db = new PrismaClient();

// ─── مولد PDF بسيط (نصوص إنجليزية) ───────────────────────

function buildPdf(title: string, lines: string[]): Buffer {
  const esc = (s: string) => s.replace(/[\\()]/g, (m) => "\\" + m);
  const parts: string[] = [];
  parts.push(`BT /F1 20 Tf 56 780 Td (${esc(title)}) Tj ET`);
  parts.push("0 0 0 RG 1 w 56 768 m 539 768 l S");
  let y = 740;
  for (const line of lines) {
    parts.push(`BT /F1 12 Tf 56 ${y} Td (${esc(line)}) Tj ET`);
    y -= 22;
  }
  const content = parts.join("\n");

  const objects: Record<number, string> = {
    1: "<< /Type /Catalog /Pages 2 0 R >>",
    2: "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    3: "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    4: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    5: `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
  };

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (let i = 1; i <= 5; i++) {
    offsets[i] = pdf.length;
    pdf += `${i} 0 obj\n${objects[i]}\nendobj\n`;
  }
  const xrefStart = pdf.length;
  pdf += "xref\n0 6\n0000000000 65535 f \n";
  for (let i = 1; i <= 5; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;
  return Buffer.from(pdf, "latin1");
}

// ─── البيانات ────────────────────────────────────────────

async function main() {
  console.log("🌱 بدء تهيئة البيانات...");

  // مسار نسبي من جذر المشروع — يعمل على أي جهاز
  const uploadsDir = join(process.cwd(), "public", "uploads");
  if (!existsSync(uploadsDir)) mkdirSync(uploadsDir, { recursive: true });

  // ملفات PDF تجريبية
  const lecturePdf = "/uploads/sample-lecture-1.pdf";
  const summaryPdf = "/uploads/sample-summary-1.pdf";
  writeFileSync(
    `${uploadsDir}/sample-lecture-1.pdf`,
    buildPdf("Community Nutrition - Lecture 1", [
      "Introduction to Community Nutrition",
      "",
      "1. Definition: Community nutrition studies the relationship",
      "   between diet and health in populations.",
      "",
      "2. Malnutrition includes:",
      "   - Undernutrition (wasting, stunting, underweight)",
      "   - Overnutrition (overweight, obesity)",
      "   - Micronutrient deficiencies (anemia, vitamin A, iodine)",
      "",
      "3. UNICEF Framework: immediate, underlying and basic",
      "   causes of malnutrition.",
      "",
      "This is a sample PDF file for demonstration.",
    ])
  );
  writeFileSync(
    `${uploadsDir}/sample-summary-1.pdf`,
    buildPdf("Malnutrition & Food Security - Summary", [
      "Key points summary",
      "",
      "- Food security has 4 pillars: availability, access,",
      "  utilization, and stability.",
      "",
      "- Anthropometric indicators:",
      "  * Weight-for-height: wasting (acute malnutrition)",
      "  * Height-for-age: stunting (chronic malnutrition)",
      "  * Weight-for-age: underweight",
      "  * BMI = weight (kg) / height (m)^2",
      "",
      "- Iron deficiency anemia is the most common",
      "  micronutrient disorder in Egypt.",
      "",
      "This is a sample PDF file for demonstration.",
    ])
  );
  console.log("✓ ملفات PDF التجريبية اتعملت");

  // ─── المستخدمون ───
  const adminEmail = (process.env.ADMIN_EMAILS ?? "admin@hikayatna.app").split(",")[0].trim().toLowerCase();
  const adminPassword = process.env.ADMIN_SEED_PASSWORD ?? "Admin@123";

  const admin = await db.user.upsert({
    where: { email: adminEmail },
    update: { role: "ADMIN" },
    create: {
      email: adminEmail,
      name: "أدمن المجموعة",
      password: hashPassword(adminPassword),
      role: "ADMIN",
    },
  });
  console.log(`✓ الأدمن: ${admin.email}`);

  const student = await db.user.upsert({
    where: { email: "student@demo.com" },
    update: {},
    create: {
      email: "student@demo.com",
      name: "طالب تجريبي",
      password: hashPassword("Student@123"),
      role: "STUDENT",
    },
  });
  console.log(`✓ الطالب التجريبي: ${student.email}`);

  // ─── امتحان منشور ───
  const existingExam = await db.exam.findFirst({ where: { title: "امتحان تجريبي — تغذية المجتمع" } });
  if (!existingExam) {
    const exam = await db.exam.create({
      data: {
        title: "امتحان تجريبي — تغذية المجتمع",
        subject: "تغذية المجتمع",
        description: "امتحان تجريبي شامل على المحاضرة الأولى — جرّب المنصة وشوف مستواك 🎯",
        durationMin: 10,
        maxAttempts: 2,
        published: true,
        questions: {
          create: [
            {
              order: 1,
              type: "MCQ",
              text: "إيه التعريف الصح لسوء التغذية (Malnutrition)؟",
              options: JSON.stringify([
                "نقص العناصر الغذائية بس وخلاص",
                "خلل في تناول العناصر الغذائية — نقص أو زيادة أو عدم توازن",
                "الإصابة بالأمراض المعدية",
                "السمنة فقط",
              ]),
              correctAnswer: "1",
              explanation: "سوء التغذية مش النقص بس! بيشمل الزيادة (السمنة) والنقص وعدم التوازن كمان.",
              points: 2,
            },
            {
              order: 2,
              type: "MCQ",
              text: "المؤشر اللي بيقيس الوزن مقارنة بالطول وبيكشف الهزال (Wasting) اسمه إيه؟",
              options: JSON.stringify([
                "مؤشر كتلة الجسم BMI",
                "الوزن مقابل العمر",
                "الطول مقابل العمر",
                "الوزن مقابل الطول W/H",
              ]),
              correctAnswer: "3",
              explanation: "الوزن مقابل الطول (Weight-for-Height) هو المؤشر اللي بيكشف الهزال، أما الطول مقابل العمر بيكشف التقزم (Stunting).",
              points: 2,
            },
            {
              order: 3,
              type: "TRUE_FALSE",
              text: "الأمن الغذائي (Food Security) معناه إن الأكل متوفر بس وخلاص.",
              options: JSON.stringify(["صح", "غلط"]),
              correctAnswer: "1",
              explanation: "غلط! الأمن الغذائي له 4 أركان: التوفر + الوصول + الاستخدام + الاستقرار.",
              points: 1,
            },
            {
              order: 4,
              type: "TRUE_FALSE",
              text: "فقر الدم بأنيميا نقص الحديد من أكتر مشاكل سوء التغذية المنتشرة في مصر.",
              options: JSON.stringify(["صح", "غلط"]),
              correctAnswer: "0",
              explanation: "صح! الأنيميا نقص الحديد منتشرة جدًا خاصة بين الأطفال والستات الحوامل.",
              points: 1,
            },
            {
              order: 5,
              type: "SHORT_ANSWER",
              text: "إيه اسم المنظمة العالمية اللي وضعت الإطار المشهور لتحليل أسباب سوء التغذية؟",
              options: JSON.stringify([]),
              correctAnswer: "اليونيسيف|unicef|منظمة اليونيسيف",
              explanation: "إطار اليونيسيف (UNICEF Framework) بيقسم الأسباب لـ: فورية (Immediate) وأساسية (Underlying) وعميقة (Basic).",
              points: 2,
            },
            {
              order: 6,
              type: "SHORT_ANSWER",
              text: "أكمل المعادلة: مؤشر كتلة الجسم BMI = الوزن بالكيلوجرام ÷ ____________",
              options: JSON.stringify([]),
              correctAnswer: "مربع الطول|الطول تربيع|مربع الطول بالمتر",
              explanation: "BMI = الوزن (كجم) ÷ مربع الطول (م²).",
              points: 2,
            },
          ],
        },
      },
    });
    console.log(`✓ الامتحان التجريبي: ${exam.title}`);

    // محاولة محلولة من الطالب التجريبي (لعرضها في النتايج)
    const now = new Date();
    const attempt = await db.attempt.create({
      data: {
        userId: student.id,
        examId: exam.id,
        startedAt: new Date(now.getTime() - 3600_000),
        expiresAt: new Date(now.getTime() - 3600_000 + 10 * 60_000),
        submittedAt: new Date(now.getTime() - 3570_000),
        status: "SUBMITTED",
        score: 8,
        totalPoints: 10,
        answers: {
          create: [
            { questionId: (await db.question.findFirst({ where: { examId: exam.id, order: 1 } }))!.id, value: "1", isCorrect: true, points: 2 },
            { questionId: (await db.question.findFirst({ where: { examId: exam.id, order: 2 } }))!.id, value: "0", isCorrect: false, points: 0 },
            { questionId: (await db.question.findFirst({ where: { examId: exam.id, order: 3 } }))!.id, value: "1", isCorrect: true, points: 1 },
            { questionId: (await db.question.findFirst({ where: { examId: exam.id, order: 4 } }))!.id, value: "0", isCorrect: true, points: 1 },
            { questionId: (await db.question.findFirst({ where: { examId: exam.id, order: 5 } }))!.id, value: "اليونيسيف", isCorrect: true, points: 2 },
            { questionId: (await db.question.findFirst({ where: { examId: exam.id, order: 6 } }))!.id, value: null, isCorrect: false, points: 0 },
          ],
        },
      },
    });
    console.log(`✓ محاولة تجريبية للطالب (8/10): ${attempt.id}`);
  }

  // ─── امتحان مسودة ───
  const existingDraft = await db.exam.findFirst({ where: { title: "امتحان الأمن الغذائي (مسودة)" } });
  if (!existingDraft) {
    await db.exam.create({
      data: {
        title: "امتحان الأمن الغذائي (مسودة)",
        subject: "تغذية المجتمع",
        description: "امتحان لسه تحت الإعداد — مش ظاهر للطلبة لحد ما ينشر",
        durationMin: 15,
        maxAttempts: 1,
        published: false,
        questions: {
          create: [
            {
              order: 1,
              type: "MCQ",
              text: "كم ركن رئيسي للأمن الغذائي؟",
              options: JSON.stringify(["رُكنين", "3 أركان", "4 أركان", "5 أركان"]),
              correctAnswer: "2",
              explanation: "التوفر، الوصول، الاستخدام، الاستقرار.",
              points: 2,
            },
          ],
        },
      },
    });
    console.log("✓ امتحان المسودة");
  }

  // ─── محاضرة وملخص ───
  const existingLecture = await db.lecture.findFirst({ where: { title: "المحاضرة الأولى — مقدمة في تغذية المجتمع" } });
  if (!existingLecture) {
    await db.lecture.create({
      data: {
        title: "المحاضرة الأولى — مقدمة في تغذية المجتمع",
        subject: "تغذية المجتمع",
        description: "مقدمة على تعريف تغذية المجتمع وأنواع سوء التغذية ومؤشرات القياس — موجودة PDF جاهزة للتحميل والعرض.",
        pdfUrl: lecturePdf,
      },
    });
    console.log("✓ محاضرة تجريبية");
  }

  const existingSummary = await db.summary.findFirst({ where: { title: "ملخص شامل — سوء التغذية والأمن الغذائي" } });
  if (!existingSummary) {
    await db.summary.create({
      data: {
        title: "ملخص شامل — سوء التغذية والأمن الغذائي",
        subject: "تغذية المجتمع",
        description: "كل النقاط المهمة في صفحة واحدة: أركان الأمن الغذائي والمؤشرات الأنثروبومترية.",
        pdfUrl: summaryPdf,
      },
    });
    console.log("✓ ملخص تجريبي");
  }

  console.log("🎉 تمت التهيئة بنجاح!");
  console.log(`   أدمن: ${adminEmail} / ${adminPassword}`);
  console.log("   طالب: student@demo.com / Student@123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
