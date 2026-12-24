// ═══════════════════════════════════════════════════════
// عدّاد عربي بسيط من الداتا: «4 محاضرات» / «1 محاضرة»
// ═══════════════════════════════════════════════════════

export interface CountForms {
  /** المفرد: محاضرة */
  one: string;
  /** المثنى: محاضرتان */
  two: string;
  /** الجمع (3–10): محاضرات */
  few: string;
}

export function arabicCount(count: number, forms: CountForms): string {
  const word = count === 2 ? forms.two : count >= 3 && count <= 10 ? forms.few : forms.one;
  return `${count} ${word}`;
}
