// GET /api/auth/providers — طرق الدخول المتاحة (للعميل)
import { NextResponse } from "next/server";
import { isGoogleConfigured } from "@/lib/auth";

export async function GET() {
  return NextResponse.json({ google: isGoogleConfigured() });
}
