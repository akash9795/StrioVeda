import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import {
  SESSION_COOKIE_NAME,
  ONBOARDING_COOKIE_NAME,
  signSessionToken,
  verifySessionToken,
  signOnboardingToken,
  verifyOnboardingToken,
  type SessionPayload,
  type OnboardingPayload,
} from "@/lib/session-token";

export {
  SESSION_COOKIE_NAME,
  ONBOARDING_COOKIE_NAME,
  signSessionToken,
  verifySessionToken,
  signOnboardingToken,
  verifyOnboardingToken,
  type SessionPayload,
  type OnboardingPayload,
};

export async function getSessionCookie(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getCurrentUser() {
  const session = await getSessionCookie();
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      phone: true,
      fullName: true,
      email: true,
      age: true,
      gender: true,
      heightCm: true,
      weightKg: true,
      unitPreference: true,
      healthGoals: true,
      role: true,
      status: true,
      isProfileComplete: true,
      createdAt: true,
    },
  });

  if (!user || user.status !== "ACTIVE") {
    return null;
  }

  return user;
}

export async function requireAuthenticatedUser() {
  const user = await getCurrentUser();
  if (!user) {
    throw new AuthError("Authentication required", 401);
  }
  return user;
}

export async function requireAdminUser() {
  const user = await requireAuthenticatedUser();
  if (user.role !== "ADMIN") {
    throw new AuthError("Admin access required", 403);
  }
  return user;
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}
