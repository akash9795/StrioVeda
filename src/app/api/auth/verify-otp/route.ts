import { NextRequest, NextResponse } from "next/server";
import { verifyOtpSchema } from "@/lib/validators";
import { normalizePhone } from "@/lib/utils";
import { verifyOtpCode, OtpGatewayError } from "@/lib/otp";
import { prisma } from "@/lib/prisma";
import { getEnvConfig } from "@/lib/env";
import {
  ONBOARDING_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  signOnboardingToken,
  signSessionToken,
} from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = verifyOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid OTP payload" },
        { status: 400 }
      );
    }

    const phone = normalizePhone(parsed.data.phone);
    if (!phone) {
      return NextResponse.json(
        { error: "Invalid mobile number" },
        { status: 400 }
      );
    }

    await verifyOtpCode(phone, parsed.data.otp);

    const cfg = getEnvConfig();
    const isAdminPhone = cfg.adminPhones.includes(phone);

    let user = await prisma.user.findUnique({ where: { phone } });

    if (user && user.status !== "ACTIVE") {
      return NextResponse.json(
        { error: "Your account is currently suspended. Contact support." },
        { status: 403 }
      );
    }

    if (!user) {
      user = await prisma.user.create({
        data: {
          phone,
          role: isAdminPhone ? "ADMIN" : "USER",
          status: "ACTIVE",
          isProfileComplete: false,
        },
      });
    } else if (isAdminPhone && user.role !== "ADMIN") {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { role: "ADMIN" },
      });
    }

    // If new or incomplete profile, require onboarding profile details
    if (!user.isProfileComplete) {
      const onboardingToken = await signOnboardingToken(phone);
      const response = NextResponse.json({
        success: true,
        requiresProfileCompletion: true,
        phone,
        role: user.role,
      });
      response.cookies.set(ONBOARDING_COOKIE_NAME, onboardingToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: cfg.isProd,
        path: "/",
        maxAge: 60 * 20,
      });
      return response;
    }

    const sessionToken = await signSessionToken({
      userId: user.id,
      phone: user.phone,
      role: user.role,
    });

    const response = NextResponse.json({
      success: true,
      requiresProfileCompletion: false,
      user: {
        id: user.id,
        phone: user.phone,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });

    response.cookies.set(SESSION_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: cfg.isProd,
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });
    response.cookies.delete(ONBOARDING_COOKIE_NAME);

    return response;
  } catch (error) {
    if (error instanceof OtpGatewayError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status }
      );
    }
    console.error("verify-otp error:", error);
    return NextResponse.json(
      { error: "Unable to verify OTP right now." },
      { status: 500 }
    );
  }
}
