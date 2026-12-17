"use client";

// ═══════════════════════════════════════════════════════
// صفحات قانونية بسيطة: شروط الاستخدام وسياسة الخصوصية
// ═══════════════════════════════════════════════════════

import { ArrowRight, FileText, ShieldCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/components/app/router";

const TERMS = [
  {
    title: "استخدام المنصة",
    body: "المنصة لمذاكرة أعضاء المجموعة. ممنوع نشر المحتوى أو بيعه أو مشاركة الحساب مع حد تاني.",
  },
  {
    title: "الحساب",
    body: "انت مسؤول عن كلمة السر وعن كل نشاط على حسابك. بلّغ الإدارة لو شكيت إن حد دخل حسابك.",
  },
  {
    title: "المحتوى",
    body: "الامتحانات والملخصات للمذاكرة الشخصية. أي إساءة استخدام ممكن تؤدي لوقف الحساب.",
  },
  {
    title: "التغييرات",
    body: "ممكن نحدّث الشروط من وقت للتاني، والاستخدام بعد التحديث معناه موافقتك.",
  },
];

const PRIVACY = [
  {
    title: "البيانات اللي بنجمعها",
    body: "الاسم والإيميل وكلمة السر المشفرة، ونتايج محاولاتك في الامتحانات.",
  },
  {
    title: "ليه بنجمعها",
    body: "عشان تسجيل الدخول، وعرض نتايجك، ومتابعة تقدمك. مش بنبيع بياناتك لأي حد.",
  },
  {
    title: "مين يشوفها",
    body: "انت تشوف نتايجك بس. الإدارة تشوف النتايج والإحصائيات لإدارة المنصة.",
  },
  {
    title: "حسابك",
    body: "تقدر تطلب حذف حسابك وبياناتك من الإدارة في أي وقت.",
  },
];

export function LegalView({ kind }: { kind: "terms" | "privacy" }) {
  const { navigate } = useRouter();
  const isTerms = kind === "terms";
  const sections = isTerms ? TERMS : PRIVACY;
  const Icon = isTerms ? FileText : ShieldCheck;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/12 text-primary">
          <Icon className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-xl font-black md:text-2xl">
            {isTerms ? "شروط الاستخدام" : "سياسة الخصوصية"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isTerms ? "قواعد استخدام المنصة" : "إزاي بنحافظ على بياناتك"}
          </p>
        </div>
      </div>

      <Card className="border-border/70">
        <CardContent className="space-y-5 p-5 sm:p-6">
          {sections.map((section) => (
            <section key={section.title} className="space-y-1.5">
              <h2 className="text-base font-black text-foreground">{section.title}</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">{section.body}</p>
            </section>
          ))}
        </CardContent>
      </Card>

      <Button onClick={() => navigate("/login")} variant="secondary" className="gap-1.5 rounded-xl font-bold">
        <ArrowRight className="h-4 w-4" /> رجوع للدخول
      </Button>
    </div>
  );
}
