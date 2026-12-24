// ═══════════════════════════════════════════════════════
// مصدر بيانات الامتحانات — سطر واحد لكل امتحان
// إضافة امتحان جديد = إضافة سطر واحد في EXAM_ITEMS
// ═══════════════════════════════════════════════════════

export interface CatalogExam {
  id: string;
  title: string;
  subject: string;
  description: string;
  scope: "LECTURE" | "SECTION";
  durationMin: number;
  maxAttempts: number;
  questionCount: number;
  totalPoints: number;
  createdAt: string;
}

function exam(
  id: string,
  title: string,
  subject: string,
  description: string,
  scope: "LECTURE" | "SECTION",
  durationMin: number,
  maxAttempts: number,
  questionCount: number,
  totalPoints: number,
  createdAt: string
): CatalogExam {
  return { id, title, subject, description, scope, durationMin, maxAttempts, questionCount, totalPoints, createdAt };
}

export const EXAM_ITEMS: CatalogExam[] = [
  exam("demo-exam-1", "امتحان تجريبي — تغذية المجتمع", "تغذية المجتمع", "أسئلة اختيار من متعدد وصح وخطأ على أول محاضرتين.", "LECTURE", 10, 2, 6, 10, "2026-12-18T10:00:00.000Z"),
  exam("demo-exam-2", "امتحان تجريبي — الفيتامينات", "كيمياء حيوية", "أهم الفيتامينات ومصادرها وأعراض نقصها.", "LECTURE", 15, 2, 8, 16, "2026-12-14T10:00:00.000Z"),
  exam("demo-exam-3", "امتحان — الأمن الغذائي وسوء التغذية", "تغذية المجتمع", "مفاهيم الأمن الغذائي وأركانه وسوء التغذية.", "LECTURE", 12, 2, 5, 10, "2026-12-10T10:00:00.000Z"),
  exam("demo-exam-4", "امتحان سكشن — تقييم الحالة الغذائية", "تغذية المجتمع", "القياسات الأنثروبومترية ومؤشر كتلة الجسم.", "SECTION", 12, 3, 5, 10, "2026-12-08T10:00:00.000Z"),
  exam("demo-exam-5", "امتحان سكشن — المعادن والفقر الدم", "كيمياء حيوية", "الحديد والزنك والكالسيوم وأهم مصادرها.", "SECTION", 10, 3, 5, 10, "2026-12-04T10:00:00.000Z"),
  exam("demo-exam-6", "امتحان — فسيولوجيا التغذية والهضم", "فسيولوجيا", "الهضم والامتصاص في الجهاز الهضمي.", "LECTURE", 20, 2, 10, 20, "2026-11-28T10:00:00.000Z"),
];
