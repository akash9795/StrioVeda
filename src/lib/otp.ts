import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { getEnvConfig } from "@/lib/env";

const OTP_EXPIRY_MINUTES = 5;
const OTP_MAX_ATTEMPTS = 5;
const OTP_RESEND_COOLDOWN_SECONDS = 30;
const OTP_MAX_RESENDS_PER_WINDOW = 5;

export interface SmsDispatchResult {
  delivered: boolean;
  provider: string;
  devOtpPreview?: string;
}

function hashOtp(phone: string, code: string): string {
  const { otpSecret } = getEnvConfig();
  return crypto
    .createHmac("sha256", otpSecret)
    .update(`${phone}:${code}`)
    .digest("hex");
}

function generateSixDigitOtp(): string {
  return crypto.randomInt(100000, 1000000).toString();
}

async function sendViaSmsGateway(
  phone: string,
  code: string
): Promise<SmsDispatchResult> {
  const cfg = getEnvConfig();

  if (cfg.smsProvider === "msg91") {
    if (!cfg.msg91AuthKey || !cfg.msg91TemplateId) {
      throw new OtpGatewayError(
        "MSG91 SMS gateway is selected but MSG91_AUTH_KEY or MSG91_TEMPLATE_ID is missing.",
        503
      );
    }

    const mobileDigits = phone.replace(/^\+/, "");
    const response = await fetch("https://control.msg91.com/api/v5/otp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        authkey: cfg.msg91AuthKey,
      },
      body: JSON.stringify({
        template_id: cfg.msg91TemplateId,
        mobile: mobileDigits,
        otp: code,
        sender: cfg.msg91SenderId,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new OtpGatewayError(
        `MSG91 OTP delivery failed (${response.status}): ${errText}`,
        502
      );
    }

    return { delivered: true, provider: "msg91" };
  }

  if (cfg.smsProvider === "twilio") {
    if (
      !cfg.twilioAccountSid ||
      !cfg.twilioAuthToken ||
      !cfg.twilioFromNumber
    ) {
      throw new OtpGatewayError(
        "Twilio SMS gateway is selected but Twilio credentials are missing.",
        503
      );
    }

    const authHeader = Buffer.from(
      `${cfg.twilioAccountSid}:${cfg.twilioAuthToken}`
    ).toString("base64");

    const params = new URLSearchParams({
      To: phone,
      From: cfg.twilioFromNumber,
      Body: `Your STRIOVEDA verification OTP is ${code}. Valid for ${OTP_EXPIRY_MINUTES} minutes. Do not share it with anyone.`,
    });

    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${cfg.twilioAccountSid}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${authHeader}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params.toString(),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      throw new OtpGatewayError(
        `Twilio OTP delivery failed (${response.status}): ${errText}`,
        502
      );
    }

    return { delivered: true, provider: "twilio" };
  }

  if (cfg.smsProvider === "custom_webhook") {
    if (!cfg.smsWebhookUrl) {
      throw new OtpGatewayError(
        "Custom SMS webhook selected but SMS_WEBHOOK_URL is missing.",
        503
      );
    }

    const response = await fetch(cfg.smsWebhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(cfg.smsWebhookApiKey
          ? { Authorization: `Bearer ${cfg.smsWebhookApiKey}` }
          : {}),
      },
      body: JSON.stringify({
        phone,
        otp: code,
        expiryMinutes: OTP_EXPIRY_MINUTES,
        brand: "STRIOVEDA",
      }),
    });

    if (!response.ok) {
      throw new OtpGatewayError(
        `Custom SMS webhook failed with status ${response.status}`,
        502
      );
    }

    return { delivered: true, provider: "custom_webhook" };
  }

  // No external SMS provider configured
  if (cfg.isProd || !cfg.allowDevOtpConsole) {
    throw new OtpGatewayError(
      "SMS OTP gateway is not configured. Set SMS_PROVIDER (msg91, twilio, or custom_webhook) and provider credentials in environment variables.",
      503
    );
  }

  console.info(
    `\n[STRIOVEDA DEV OTP] Phone: ${phone} | OTP: ${code} | Expires in ${OTP_EXPIRY_MINUTES}m\n`
  );

  return {
    delivered: true,
    provider: "dev-console",
    devOtpPreview: code,
  };
}

export async function issueOtp(phone: string) {
  const now = new Date();
  const latest = await prisma.otpVerification.findFirst({
    where: { phone, consumedAt: null },
    orderBy: { createdAt: "desc" },
  });

  if (latest) {
    const secondsSinceLastSend = Math.floor(
      (now.getTime() - latest.lastSentAt.getTime()) / 1000
    );
    if (secondsSinceLastSend < OTP_RESEND_COOLDOWN_SECONDS) {
      const waitSeconds = OTP_RESEND_COOLDOWN_SECONDS - secondsSinceLastSend;
      throw new OtpGatewayError(
        `Please wait ${waitSeconds} seconds before requesting another OTP.`,
        429
      );
    }

    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    if (latest.createdAt > oneHourAgo && latest.resendCount >= OTP_MAX_RESENDS_PER_WINDOW) {
      throw new OtpGatewayError(
        "Maximum OTP resend limit reached for this hour. Please try again later.",
        429
      );
    }
  }

  const cfg = getEnvConfig();
  const useDevStaticOtp =
    !cfg.isProd &&
    !cfg.smsProvider &&
    cfg.allowDevOtpConsole &&
    /^\d{6}$/.test(cfg.devStaticOtp);

  const otpCode = useDevStaticOtp ? cfg.devStaticOtp : generateSixDigitOtp();
  const codeHash = hashOtp(phone, otpCode);
  const expiresAt = new Date(now.getTime() + OTP_EXPIRY_MINUTES * 60 * 1000);

  // Dispatch first so we don't store unusable tokens if provider rejects
  const dispatch = await sendViaSmsGateway(phone, otpCode);

  const record = await prisma.otpVerification.create({
    data: {
      phone,
      codeHash,
      expiresAt,
      maxAttempts: OTP_MAX_ATTEMPTS,
      resendCount: latest ? latest.resendCount + 1 : 0,
      lastSentAt: now,
    },
  });

  return {
    verificationId: record.id,
    expiresAt: record.expiresAt.toISOString(),
    resendCooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
    provider: dispatch.provider,
    devOtpPreview: dispatch.devOtpPreview,
  };
}

export async function verifyOtpCode(phone: string, submittedOtp: string) {
  const now = new Date();

  const record = await prisma.otpVerification.findFirst({
    where: {
      phone,
      consumedAt: null,
    },
    orderBy: { createdAt: "desc" },
  });

  if (!record) {
    throw new OtpGatewayError(
      "No active OTP request found for this mobile number. Please request a new OTP.",
      400
    );
  }

  if (record.expiresAt < now) {
    throw new OtpGatewayError(
      "This OTP has expired. Please request a new OTP.",
      400
    );
  }

  if (record.attempts >= record.maxAttempts) {
    throw new OtpGatewayError(
      "Too many incorrect OTP attempts. Please request a new OTP.",
      429
    );
  }

  const expectedHash = hashOtp(phone, submittedOtp);
  const isMatch = crypto.timingSafeEqual(
    Buffer.from(record.codeHash, "hex"),
    Buffer.from(expectedHash, "hex")
  );

  if (!isMatch) {
    const nextAttempts = record.attempts + 1;
    await prisma.otpVerification.update({
      where: { id: record.id },
      data: { attempts: nextAttempts },
    });
    const remaining = Math.max(0, record.maxAttempts - nextAttempts);
    throw new OtpGatewayError(
      remaining > 0
        ? `Invalid OTP. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`
        : "Invalid OTP. Attempt limit reached. Please request a new OTP.",
      400
    );
  }

  await prisma.otpVerification.update({
    where: { id: record.id },
    data: {
      verifiedAt: now,
      consumedAt: now,
    },
  });

  return { verified: true };
}

export class OtpGatewayError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}
