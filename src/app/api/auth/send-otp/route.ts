import { NextRequest, NextResponse } from "next/server";
import { sendOtpSchema } from "@/lib/validators";
import { normalizePhone } from "@/lib/utils";
import { issueOtp, OtpGatewayError } from "@/lib/otp";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = sendOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid mobile number" },
        { status: 400 }
      );
    }

    const phone = normalizePhone(parsed.data.phone);
    if (!phone) {
      return NextResponse.json(
        {
          error:
            "Please enter a valid 10-digit Indian mobile number or E.164 phone number.",
        },
        { status: 400 }
      );
    }

    const result = await issueOtp(phone);

    return NextResponse.json({
      success: true,
      phone,
      expiresAt: result.expiresAt,
      resendCooldownSeconds: result.resendCooldownSeconds,
      provider: result.provider,
      ...(result.devOtpPreview ? { devOtpPreview: result.devOtpPreview } : {}),
    });
  } catch (error) {
    if (error instanceof OtpGatewayError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status }
      );
    }
    console.error("send-otp error:", error);
    return NextResponse.json(
      { error: "Unable to send OTP right now. Please try again." },
      { status: 500 }
    );
  }
}
