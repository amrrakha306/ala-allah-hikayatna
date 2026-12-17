import type { Metadata, Viewport } from "next";
import { Cairo, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Providers } from "@/components/app/providers";

// مسار فرعي وقت النشر على GitHub Pages (فاضي في التشغيل العادي)
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

// خط Cairo العربي الواضح
const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  display: "swap",
});

// خط المتن في كل الموقع
const plex = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "على الله حكايتنا 😴📚 — منصة الامتحانات والمحاضرات",
    template: "%s | على الله حكايتنا 😴📚",
  },
  description:
    "منصة طلابية لطلبة نظم التغذية — جامعة المنصورة: امتحانات تفاعلية ومحاضرات وملخصات 🐱📚",
  applicationName: "على الله حكايتنا 😴📚",
  openGraph: {
    type: "website",
    locale: "ar_EG",
    siteName: "على الله حكايتنا 😴📚",
    title: "على الله حكايتنا 😴📚 — امتحانات ومحاضرات لطلبة نظم التغذية",
    description: "امتحانات بالوقت، محاضرات منظمة، وملخصات PDF — كل حاجة للمادة في مكان واحد.",
    images: [{ url: `${BASE}/og-image.jpg`, width: 1200, height: 630, alt: "على الله حكايتنا 😴📚" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "على الله حكايتنا 😴📚",
    description: "امتحانات ومحاضرات وملخصات لطلبة نظم التغذية — جامعة المنصورة.",
    images: [`${BASE}/og-image.jpg`],
  },
  manifest: `${BASE}/manifest.json`,
  icons: {
    icon: [
      { url: `${BASE}/icons/favicon-32.png`, sizes: "32x32", type: "image/png" },
      { url: `${BASE}/icons/favicon-96.png`, sizes: "96x96", type: "image/png" },
    ],
    apple: `${BASE}/icons/apple-touch-icon.png`,
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "على الله حكايتنا 😴📚",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#8b7355" },
    { media: "(prefers-color-scheme: dark)", color: "#191410" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className={`${cairo.variable} ${plex.variable} font-sans antialiased bg-background text-foreground`}>
        <Providers>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
