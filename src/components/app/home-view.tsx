"use client";

// ═══════════════════════════════════════════════════════
// الصفحة الرئيسية: هيرو بالقطة + ٣ أقسام رئيسية
// ═══════════════════════════════════════════════════════

import Image from "next/image";
import { motion } from "framer-motion";
import { FileQuestion, Video, FileText, ChevronLeft, Sparkles, LogIn } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/components/app/router";
import { useAuth } from "@/components/app/providers";
import { APP_NAME } from "@/components/app/app-shell";

const SECTIONS = [
  {
    key: "exams",
    title: "الامتحانات",
    desc: "امتحن نفسك بالوقت وشوف نتيجتك فورًا مع المراجعة والشرح",
    icon: FileQuestion,
  },
  {
    key: "lectures",
    title: "المحاضرات",
    desc: "محاضرات المادة مقسمة ومنظمة — فيديو أو PDF في مكان واحد",
    icon: Video,
  },
  {
    key: "summaries",
    title: "الملخصات",
    desc: "ملخصات PDF تقدر تقراها من التطبيق أو تحملها على طول",
    icon: FileText,
  },
];

export function HomeView() {
  const { navigate } = useRouter();
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      {/* الهيرو */}
      <section className="hero-warm relative overflow-hidden rounded-3xl border border-border/70 p-6 sm:p-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative z-10 flex flex-col items-center gap-5 text-center sm:gap-6"
        >
          <div className="relative">
            <div className="absolute -inset-3 rounded-3xl bg-primary/10 blur-xl" aria-hidden />
            <span className="relative block overflow-hidden rounded-3xl border-4 border-card shadow-lg">
              <Image
                src="/mascot.jpg"
                alt="قطة المجموعة الشهيرة — تسقط الدراسة"
                width={140}
                height={140}
                priority
                className="h-32 w-32 object-cover sm:h-40 sm:w-40"
              />
            </span>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-black sm:text-4xl">{APP_NAME}</h1>
            <p className="flex flex-wrap items-center justify-center gap-1.5 text-sm font-bold text-muted-foreground sm:text-base">
              <Sparkles className="h-4 w-4 text-primary" />
              امتحانات • محاضرات • ملخصات — مذاكرة جماعية على أصولها
            </p>
          </div>

          {!user && (
            <Button
              onClick={() => navigate("/login")}
              size="lg"
              className="h-12 gap-2 rounded-2xl px-8 text-base font-black shadow-lg"
            >
              <LogIn className="h-5 w-5" /> ابدأ معانا — سجل دخول
            </Button>
          )}
          {user && (
            <p className="rounded-full bg-primary/12 px-4 py-1.5 text-sm font-black text-primary">
              أهلًا يا {user.name.split(" ")[0]} 👋 يلا نذاكر!
            </p>
          )}
        </motion.div>
      </section>

      {/* الأقسام */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="أقسام المنصة">
        {SECTIONS.map((section, i) => {
          const Icon = section.icon;
          return (
            <motion.button
              key={section.key}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 + i * 0.08, ease: "easeOut" }}
              onClick={() => navigate(user ? `/${section.key}` : "/login")}
              className="group text-start"
            >
              <Card className="h-full border-border/70 shadow-sm transition-all group-hover:-translate-y-1 group-hover:shadow-lg">
                <CardContent className="flex h-full flex-col gap-3 p-5 sm:p-6">
                  <div className="flex items-center justify-between">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/12 text-primary transition-transform group-hover:scale-105">
                      <Icon className="h-7 w-7" />
                    </span>
                    <ChevronLeft className="h-5 w-5 text-muted-foreground transition-transform group-hover:-translate-x-1" />
                  </div>
                  <div className="space-y-1.5">
                    <h2 className="text-xl font-black">{section.title}</h2>
                    <p className="text-sm leading-relaxed text-muted-foreground">{section.desc}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.button>
          );
        })}
      </section>

      {/* لمحة */}
      <section className="rounded-2xl border border-dashed border-border/70 bg-card/50 p-5 text-center text-sm font-bold text-muted-foreground sm:p-6">
        😴📚 تسقط الدراسة؟ إحنا لأ — ذاكر مع الشلة وارفع معدلك درجة درجة
      </section>
    </div>
  );
}
