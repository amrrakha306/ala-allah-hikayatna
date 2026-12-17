"use client";

// ═══════════════════════════════════════════════════════
// منصة "على الله حكايتنا 😴📚" — نقطة الدخول الوحيدة
// كل الصفحات تعمل داخل المسار / عبر راوتر هاش
// ═══════════════════════════════════════════════════════

import { useEffect, type ReactNode } from "react";
import { Loader2, Ghost } from "lucide-react";
import { RouterProvider, useRouter } from "@/components/app/router";
import { AppShell, Logo, APP_NAME } from "@/components/app/app-shell";
import { useAuth } from "@/components/app/providers";
import { AuthView } from "@/components/app/auth-view";
import { HomeView } from "@/components/app/home-view";
import { LandingView } from "@/components/app/landing-view";
import { ExamsView } from "@/components/app/student/exams-view";
import { ExamDetailsView } from "@/components/app/student/exam-details-view";
import { ExamTakeView } from "@/components/app/student/exam-take-view";
import { ResultView } from "@/components/app/student/result-view";
import { MyResultsView } from "@/components/app/student/my-results-view";
import { LecturesLibrary, SectionsLibrary, FilesLibrary } from "@/components/app/student/library-pages";
import { SummariesView } from "@/components/app/student/summaries-view";
import { AdminLayout } from "@/components/app/admin/admin-layout";
import { AdminOverview } from "@/components/app/admin/admin-overview";
import { AdminExamsView } from "@/components/app/admin/admin-exams-view";
import { AdminExamEditor } from "@/components/app/admin/admin-exam-editor";
import { AdminLecturesView } from "@/components/app/admin/admin-lectures-view";
import { AdminSummariesView } from "@/components/app/admin/admin-summaries-view";
import { AdminResultsView } from "@/components/app/admin/admin-results-view";
import { AdminStatsView } from "@/components/app/admin/admin-stats-view";
import { GuestPreview } from "@/components/app/guest-preview";
import { LegalView } from "@/components/app/legal-view";
import { ResetView } from "@/components/app/reset-view";
import { Button } from "@/components/ui/button";

// ─── شاشة التحميل ────────────────────────────────────────

function Splash() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
      <div className="animate-float-slow">
        <Logo size={72} />
      </div>
      <div className="flex items-center gap-2 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span className="font-bold">ثواني بنجهّز حاجاتك…</span>
      </div>
    </div>
  );
}

function NotFound() {
  const { navigate } = useRouter();
  return (
    <div className="animate-pop flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
      <Ghost className="animate-bob h-14 w-14 text-primary" />
      <div>
        <h1 className="text-2xl font-black">الصفحة دي مش موجودة</h1>
        <p className="mt-1 text-muted-foreground">يمكن الرابط قديم أو فيه غلطة مطبعية</p>
      </div>
      <Button onClick={() => navigate("/")} className="rounded-xl font-bold">
        ارجع للرئيسية
      </Button>
    </div>
  );
}

// ─── إعادة التوجيه ───────────────────────────────────────

function Redirect({ to, replace = false }: { to: string; replace?: boolean }) {
  const { navigate } = useRouter();
  useEffect(() => {
    navigate(to, { replace });
  }, [navigate, to, replace]);
  return <Splash />;
}

// ─── لوحة الأدمن (مسارات فرعية) ──────────────────────────

function AdminSwitch() {
  const { route } = useRouter();
  const [, sub, param] = route.segments; // ["admin", ...]

  let content: ReactNode;
  switch (sub) {
    case undefined:
    case "":
      content = <AdminOverview />;
      break;
    case "exams":
      if (param === "new") content = <AdminExamEditor />;
      else if (param) content = <AdminExamEditor examId={param} />;
      else content = <AdminExamsView />;
      break;
    case "lectures":
      content = <AdminLecturesView />;
      break;
    case "summaries":
      content = <AdminSummariesView />;
      break;
    case "results":
      content = <AdminResultsView />;
      break;
    case "stats":
      content = <AdminStatsView />;
      break;
    default:
      content = <NotFound />;
  }
  return <AdminLayout>{content}</AdminLayout>;
}

// ─── توجيه مسارات الطالب ─────────────────────────────────

function StudentSwitch() {
  const { route } = useRouter();
  const { user } = useAuth();
  const [root, param, sub] = route.segments;

  switch (root) {
    case undefined:
    case "":
      // الزائر يشوف صفحة تعريفية، والمسجل يشوف صفحته
      return user ? <HomeView /> : <LandingView />;
    case "exams":
      return user ? <ExamsView /> : <GuestPreview kind="exams" />;
    case "lectures":
      return user ? <LecturesLibrary /> : <GuestPreview kind="lectures" />;
    case "sections":
      return user ? <SectionsLibrary /> : <GuestPreview kind="lectures" />;
    case "files":
      return user ? <FilesLibrary /> : <GuestPreview kind="lectures" />;
    case "terms":
      return <LegalView kind="terms" />;
    case "privacy":
      return <LegalView kind="privacy" />;
    case "reset":
      return <ResetView />;
    case "exam":
      if (sub === "take") return <ExamTakeView examId={param} />;
      return <ExamDetailsView examId={param} />;
    case "result":
      return <ResultView attemptId={param} />;
    case "my-results":
      return <MyResultsView />;
    case "summaries":
      return <SummariesView />;
    case "admin":
      return <AdminSwitch />;
    default:
      return <NotFound />;
  }
}

// ─── عنوان الصفحة لكل مسار ───────────────────────────────

const TITLES: Record<string, string> = {
  "/": "الرئيسية",
  "/login": "الدخول",
  "/exams": "الامتحانات",
  "/lectures": "المحاضرات",
  "/sections": "السكاشن",
  "/files": "ملفات إضافية",
  "/summaries": "الملخصات",
  "/my-results": "نتايجي",
  "/terms": "شروط الاستخدام",
  "/privacy": "سياسة الخصوصية",
  "/reset": "إعادة تعيين كلمة السر",
  "/admin": "لوحة الأدمن",
};

function useDocumentTitle(path: string) {
  useEffect(() => {
    const name = TITLES[path] ?? "الرئيسية";
    document.title = `${name} | على الله حكايتنا 😴📚`;
  }, [path]);
}

// ─── بوابة الحماية ───────────────────────────────────────

// صفحات مفتوحة للزائر (معاينة + قانوني + إعادة تعيين)
const PUBLIC_PATHS = ["/", "/login", "/exams", "/lectures", "/terms", "/privacy", "/reset"];

function ViewSwitch() {
  const { route } = useRouter();
  const { user, loading } = useAuth();
  useDocumentTitle(route.path);

  const isTakingExam = route.segments[0] === "exam" && route.segments[2] === "take";

  // شاشة الامتحان = ملء الشاشة (بدون هيدر ونافيغيشن)
  if (isTakingExam && !loading && user) {
    return <ExamTakeView examId={route.segments[1]} />;
  }

  let content: ReactNode;
  if (loading) {
    content = <Splash />;
  } else if (route.path === "/login") {
    if (user) return <Redirect to="/" replace />;
    // صفحة الدخول ملء الشاشة — بدون ناف بار ولا لينكات
    return <AuthView />;
  } else if (!user && !PUBLIC_PATHS.includes(route.path)) {
    // الرئيسية وصفحات المعاينة والدخول مفتوحة للزوار — الباقي محمي
    content = <Redirect to={`/login?next=${encodeURIComponent(route.path)}`} replace />;
  } else if (route.segments[0] === "admin" && user && user.role !== "ADMIN") {
    content = <Redirect to="/" replace />;
  } else {
    content = <StudentSwitch />;
  }

  return <AppShell>{content}</AppShell>;
}

export default function Page() {
  return (
    <RouterProvider>
      <ViewSwitch />
    </RouterProvider>
  );
}
