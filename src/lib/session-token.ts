import { SignJWT, jwtVerify } from "jose";
import { getEnvConfig } from "@/lib/env";

export const SESSION_COOKIE_NAME = "strioveda_session";
export const ONBOARDING_COOKIE_NAME = "strioveda_onboarding";

export interface SessionPayload {
  userId: string;
  phone: string;
  role: "USER" | "ADMIN";
}

export interface OnboardingPayload {
  phone: string;
  otpVerified: boolean;
}

function getSecretKey(): Uint8Array {
  const { sessionSecret } = getEnvConfig();
  return new TextEncoder().encode(sessionSecret);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("14d")
    .sign(getSecretKey());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      typeof payload.userId === "string" &&
      typeof payload.phone === "string" &&
      (payload.role === "USER" || payload.role === "ADMIN")
    ) {
      return {
        userId: payload.userId,
        phone: payload.phone,
        role: payload.role,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function signOnboardingToken(phone: string): Promise<string> {
  return new SignJWT({ phone, otpVerified: true })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("20m")
    .sign(getSecretKey());
}

export async function verifyOnboardingToken(
  token: string
): Promise<OnboardingPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (typeof payload.phone === "string" && payload.otpVerified === true) {
      return { phone: payload.phone, otpVerified: true };
    }
    return null;
  } catch {
    return null;
  }
}
