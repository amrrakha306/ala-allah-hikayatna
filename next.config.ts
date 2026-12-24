import type { NextConfig } from "next";

// نسخة GitHub Pages = موقع ثابت (بدون API ولا قاعدة بيانات)
// المسار على GitHub Pages بيبقى /<اسم-المستودع>
const isPages = process.env.GITHUB_PAGES === "1";
const pagesBasePath = "/ala-allah-hikayatna";

const nextConfig: NextConfig = isPages
  ? {
      output: "export",
      basePath: pagesBasePath,
      assetPrefix: pagesBasePath,
      trailingSlash: true,
      images: { unoptimized: true },
      env: {
        NEXT_PUBLIC_BASE_PATH: pagesBasePath,
        NEXT_PUBLIC_DEMO: "1",
      },
      typescript: { ignoreBuildErrors: true },
      reactStrictMode: false,
    }
  : {
      output: "standalone",
      images: {
        // نسمح برابط نسخة لصورة الشعار (?v=2) عشان الكاش يتحدّث لما الصورة تتغير
        localPatterns: [{ pathname: "/mascot.jpg" }, { pathname: "/app-preview.png" }],
      },
      /* config options here */
      typescript: {
        ignoreBuildErrors: true,
      },
      reactStrictMode: false,
    };

export default nextConfig;
