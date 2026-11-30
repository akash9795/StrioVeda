import { NextRequest, NextResponse } from "next/server";
import { completeRegistrationSchema } from "@/lib/validators";
import {
  ONBOARDING_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifyOnboardingToken,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getEnvConfig } from "@/lib/env";

export async function POST(request: NextRequest) {
  try {
    const onboardingToken = request.cookies.get(ONBOARDING_COOKIE_NAME)?.value;
    if (!onboardingToken) {
      return NextResponse.json(
        { error: "OTP verification session expired. Please verify your mobile number again." },
        { status: 401 }
      );
    }

    const payload = await verifyOnboardingToken(onboardingToken);
    if (!payload) {
      return NextResponse.json(
        { error: "Invalid onboarding token. Please verify OTP again." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = completeRegistrationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid registration details" },
        { status: 400 }
      );
    }

    const emailConflict = await prisma.user.findFirst({
      where: {
        email: parsed.data.email.toLowerCase(),
        NOT: { phone: payload.phone },
      },
    });
    if (emailConflict) {
      return NextResponse.json(
        { error: "An account with this email address already exists." },
        { status: 409 }
      );
    }

    const user = await prisma.user.update({
      where: { phone: payload.phone },
      data: {
        fullName: parsed.data.fullName,
        email: parsed.data.email.toLowerCase(),
        age: parsed.data.age,
        gender: parsed.data.gender,
        healthGoals: parsed.data.healthGoals,
        isProfileComplete: true,
      },
    });

    await prisma.notification.create({
      data: {
        userId: user.id,
        title: "Welcome to STRIOVEDA!",
        message: `Hi ${user.fullName}, your wellness account is active. Explore programs, book live classes, or schedule a consultation anytime.`,
        type: "INFO",
      },
    });

    const cfg = getEnvConfig();
    const sessionToken = await signSessionToken({
      userId: user.id,
      phone: user.phone,
      role: user.role,
    });

    const response = NextResponse.json({
      success: true,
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
    console.error("complete-registration error:", error);
    return NextResponse.json(
      { error: "Failed to complete registration." },
      { status: 500 }
    );
  }
}
