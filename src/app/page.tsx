"use client";

// ═══════════════════════════════════════════════════════
// منصة "على الله حكايتنا" — نقطة الدخول الوحيدة
// كل الصفحات تعمل داخل المسار / عبر راوتر هاش
// ═══════════════════════════════════════════════════════

import { useEffect, type ReactNode } from "react";
import { Loader2, Ghost } from "lucide-react";
import { RouterProvider, useRouter } from "@/components/app/router";
import { AppShell, Logo, APP_NAME } from "@/components/app/app-shell";
import { useAuth } from "@/components/app/providers";
import { AuthView } from "@/components/app/auth-view";
import { HomeView } from "@/components/app/home-view";
import { ExamsView } from "@/components/app/student/exams-view";
import { ExamDetailsView } from "@/components/app/student/exam-details-view";
import { ExamTakeView } from "@/components/app/student/exam-take-view";
import { ResultView } from "@/components/app/student/result-view";
import { MyResultsView } from "@/components/app/student/my-results-view";
import { LecturesView } from "@/components/app/student/lectures-view";
import { SummariesView } from "@/components/app/student/summaries-view";
import { AdminLayout } from "@/components/app/admin/admin-layout";
import { AdminOverview } from "@/components/app/admin/admin-overview";
import { AdminExamsView } from "@/components/app/admin/admin-exams-view";
import { AdminExamEditor } from "@/components/app/admin/admin-exam-editor";
import { AdminLecturesView } from "@/components/app/admin/admin-lectures-view";
import { AdminSummariesView } from "@/components/app/admin/admin-summaries-view";
import { AdminResultsView } from "@/components/app/admin/admin-results-view";
import { AdminStatsView } from "@/components/app/admin/admin-stats-view";
import { Button } from "@/components/ui/button";

// ─── شاشة التحميل ────────────────────────────────────────

function Splash() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
      <Logo size={72} />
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
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
      <Ghost className="h-14 w-14 text-primary" />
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
  const [root, param, sub] = route.segments;

  switch (root) {
    case undefined:
    case "":
      return <HomeView />;
    case "exams":
      return <ExamsView />;
    case "exam":
      if (sub === "take") return <ExamTakeView examId={param} />;
      return <ExamDetailsView examId={param} />;
    case "result":
      return <ResultView attemptId={param} />;
    case "my-results":
      return <MyResultsView />;
    case "lectures":
      return <LecturesView />;
    case "summaries":
      return <SummariesView />;
    case "admin":
      return <AdminSwitch />;
    default:
      return <NotFound />;
  }
}

// ─── بوابة الحماية ───────────────────────────────────────

function ViewSwitch() {
  const { route } = useRouter();
  const { user, loading } = useAuth();

  const isTakingExam = route.segments[0] === "exam" && route.segments[2] === "take";

  // شاشة الامتحان = ملء الشاشة (بدون هيدر ونافيغيشن)
  if (isTakingExam && !loading && user) {
    return <ExamTakeView examId={route.segments[1]} />;
  }

  let content: ReactNode;
  if (loading) {
    content = <Splash />;
  } else if (route.path === "/login") {
    content = user ? <Redirect to="/" replace /> : <AuthView />;
  } else if (!user && route.path !== "/") {
    // كل الصفحات محمية ما عدا الرئيسية وصفحة الدخول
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
