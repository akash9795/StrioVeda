import { NextResponse } from "next/server";
import { ONBOARDING_COOKIE_NAME, SESSION_COOKIE_NAME } from "@/lib/auth";
import { getEnvConfig } from "@/lib/env";

function clearAuthCookies(response: NextResponse) {
  const cfg = getEnvConfig();
  const expiredCookieOptions = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: cfg.isProd,
    path: "/",
    maxAge: 0,
    expires: new Date(0),
  };

  response.cookies.set(SESSION_COOKIE_NAME, "", expiredCookieOptions);
  response.cookies.set(ONBOARDING_COOKIE_NAME, "", expiredCookieOptions);
  response.headers.set("Cache-Control", "no-store, max-age=0");
  return response;
}

export async function POST() {
  const response = NextResponse.json({ success: true });
  return clearAuthCookies(response);
}

export async function GET(request: Request) {
  const response = NextResponse.redirect(new URL("/", request.url));
  return clearAuthCookies(response);
}
