// GET /api/auth/google/callback — رجوع جوجل بعد اختيار الحساب
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { createSession, isAdminEmail, isGoogleConfigured } from "@/lib/auth";
import { exchangeCode, OAUTH_STATE_COOKIE, requestOrigin } from "@/lib/google";

/** يرجّع المستخدم لصفحة مع رسالة خطأ في الهاش */
function fail(req: NextRequest, message: string) {
  return NextResponse.redirect(
    new URL(`/#/login?googleError=${encodeURIComponent(message)}`, requestOrigin(req))
  );
}

export async function GET(req: NextRequest) {
  if (!isGoogleConfigured()) return fail(req, "تسجيل الدخول بجوجل غير مضبوط");

  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const store = await cookies();
  const savedState = store.get(OAUTH_STATE_COOKIE)?.value;
  store.delete(OAUTH_STATE_COOKIE);

  // حماية CSRF: الحالة لازم تطابق الكوكي
  if (!code || !state || !savedState || state !== savedState) {
    return fail(req, "انتهت صلاحية المحاولة — جرّب تسجيل الدخول تاني");
  }

  try {
    const origin = requestOrigin(req);
    const profile = await exchangeCode(origin, code);
    if (!profile.emailVerified) {
      return fail(req, "إيميل جوجل غير مُتحقق منه");
    }

    // 1) حساب مربوط بجوجل بالفعل
    let user = await db.user.findUnique({ where: { googleId: profile.sub } });

    // 2) حساب بنفس الإيميل → نربطه بجوجل
    if (!user) {
      const byEmail = await db.user.findUnique({ where: { email: profile.email } });
      if (byEmail) {
        user = await db.user.update({
          where: { id: byEmail.id },
          data: {
            googleId: profile.sub,
            avatarUrl: byEmail.avatarUrl ?? profile.picture,
          },
        });
      }
    }

    // 3) حساب جديد — دائمًا طالب، والأدمن يتحدد من ADMIN_EMAILS
    if (!user) {
      user = await db.user.create({
        data: {
          email: profile.email,
          name: profile.name || profile.email.split("@")[0],
          googleId: profile.sub,
          avatarUrl: profile.picture,
          role: isAdminEmail(profile.email) ? "ADMIN" : "STUDENT",
        },
      });
    }

    await createSession({
      userId: user.id,
      email: user.email,
      role: user.role as "STUDENT" | "ADMIN",
    });

    return NextResponse.redirect(new URL("/#/", origin));
  } catch (err) {
    console.error("google callback error:", err);
    const message = err instanceof Error ? err.message : "حصل خطأ في تسجيل الدخول بجوجل";
    return fail(req, message);
  }
}
