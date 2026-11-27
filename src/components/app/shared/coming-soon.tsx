"use client";

// placeholder مؤقت — يُستبدل في المهام القادمة
import { Construction } from "lucide-react";

export function ComingSoon({ title }: { title: string }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
      <Construction className="h-12 w-12 text-primary" />
      <h1 className="text-2xl font-black">{title}</h1>
      <p className="text-muted-foreground">الجزء ده شغال حالًا على إضافته… 😅</p>
    </div>
  );
}
