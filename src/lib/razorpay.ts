import crypto from "crypto";
import Razorpay from "razorpay";
import { getEnvConfig } from "@/lib/env";

export class PaymentGatewayError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function getRazorpayClient(): Razorpay {
  const { razorpayKeyId, razorpayKeySecret } = getEnvConfig();
  if (!razorpayKeyId || !razorpayKeySecret) {
    throw new PaymentGatewayError(
      "Razorpay credentials are not configured. Set RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, and NEXT_PUBLIC_RAZORPAY_KEY_ID in environment variables.",
      503
    );
  }

  return new Razorpay({
    key_id: razorpayKeyId,
    key_secret: razorpayKeySecret,
  });
}

export function verifyRazorpayPaymentSignature(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): boolean {
  const { razorpayKeySecret } = getEnvConfig();
  if (!razorpayKeySecret) {
    throw new PaymentGatewayError(
      "RAZORPAY_KEY_SECRET is missing on the server.",
      503
    );
  }

  const body = `${params.razorpayOrderId}|${params.razorpayPaymentId}`;
  const expectedSignature = crypto
    .createHmac("sha256", razorpayKeySecret)
    .update(body)
    .digest("hex");

  const expectedBuf = Buffer.from(expectedSignature, "utf8");
  const actualBuf = Buffer.from(params.razorpaySignature, "utf8");

  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function verifyRazorpayWebhookSignature(
  rawBody: string,
  signatureHeader: string | null
): boolean {
  const { razorpayWebhookSecret } = getEnvConfig();
  if (!razorpayWebhookSecret || !signatureHeader) {
    return false;
  }

  const expected = crypto
    .createHmac("sha256", razorpayWebhookSecret)
    .update(rawBody)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(signatureHeader, "utf8");
  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}
