const isProd = process.env.NODE_ENV === "production";

export function getEnvConfig() {
  const sessionSecret =
    process.env.AUTH_SESSION_SECRET ||
    (!isProd ? "strioveda-dev-session-secret-change-in-production-32chars" : "");
  const otpSecret =
    process.env.OTP_HMAC_SECRET ||
    (!isProd ? "strioveda-dev-otp-hmac-secret-change-in-production-32chars" : "");

  if (isProd && (!sessionSecret || !otpSecret)) {
    throw new Error(
      "Missing AUTH_SESSION_SECRET or OTP_HMAC_SECRET environment variables in production."
    );
  }

  return {
    isProd,
    appUrl: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    sessionSecret,
    otpSecret,
    smsProvider: (process.env.SMS_PROVIDER || "").toLowerCase(),
    allowDevOtpConsole: process.env.ALLOW_DEV_OTP_CONSOLE !== "false" && !isProd,
    devStaticOtp:
      !isProd && /^\d{6}$/.test(process.env.DEV_STATIC_OTP || "")
        ? process.env.DEV_STATIC_OTP!
        : "",
    msg91AuthKey: process.env.MSG91_AUTH_KEY || "",
    msg91TemplateId: process.env.MSG91_TEMPLATE_ID || "",
    msg91SenderId: process.env.MSG91_SENDER_ID || "STRIOV",
    twilioAccountSid: process.env.TWILIO_ACCOUNT_SID || "",
    twilioAuthToken: process.env.TWILIO_AUTH_TOKEN || "",
    twilioFromNumber: process.env.TWILIO_FROM_NUMBER || "",
    smsWebhookUrl: process.env.SMS_WEBHOOK_URL || "",
    smsWebhookApiKey: process.env.SMS_WEBHOOK_API_KEY || "",
    razorpayKeyId: process.env.RAZORPAY_KEY_ID || "",
    razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || "",
    razorpayWebhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || "",
    storageProvider: (process.env.STORAGE_PROVIDER || "local").toLowerCase(),
    cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
    cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || "",
    cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || "",
    adminPhones: (process.env.ADMIN_PHONES || "+919999999999")
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean),
  };
}
