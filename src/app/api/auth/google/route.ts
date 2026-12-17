// GET /api/auth/google — يبدأ تسجيل الدخول بجوجل
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { buildAuthUrl, createState, OAUTH_STATE_COOKIE, requestOrigin } from "@/lib/google";
import { isGoogleConfigured } from "@/lib/auth";

export async function GET(req: NextRequest) {
  if (!isGoogleConfigured()) {
    return NextResponse.json(
      { error: "تسجيل الدخول بجوجل غير مضبوط — أضف GOOGLE_CLIENT_ID و GOOGLE_CLIENT_SECRET" },
      { status: 503 }
    );
  }

  const state = createState();
  const origin = requestOrigin(req);

  const store = await cookies();
  store.set(OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: "lax",
    secure: (req.headers.get("x-forwarded-proto") ?? "http").split(",")[0].trim() === "https",
    maxAge: 10 * 60,
    path: "/",
  });

  return NextResponse.redirect(buildAuthUrl(origin, state));
}
