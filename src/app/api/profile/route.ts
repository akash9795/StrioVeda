import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireAuthenticatedUser } from "@/lib/auth";
import { updateProfileSchema } from "@/lib/validators";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await requireAuthenticatedUser();
    return NextResponse.json({ user });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Failed to load profile" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await requireAuthenticatedUser();
    const body = await request.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid profile data" },
        { status: 400 }
      );
    }

    const emailConflict = await prisma.user.findFirst({
      where: {
        email: parsed.data.email.toLowerCase(),
        NOT: { id: user.id },
      },
    });
    if (emailConflict) {
      return NextResponse.json(
        { error: "This email address is already in use." },
        { status: 409 }
      );
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        fullName: parsed.data.fullName,
        email: parsed.data.email.toLowerCase(),
        age: parsed.data.age,
        gender: parsed.data.gender,
        ...(parsed.data.heightCm !== undefined
          ? { heightCm: parsed.data.heightCm }
          : {}),
        ...(parsed.data.weightKg !== undefined
          ? { weightKg: parsed.data.weightKg }
          : {}),
        ...(parsed.data.unitPreference !== undefined
          ? { unitPreference: parsed.data.unitPreference }
          : {}),
        healthGoals: parsed.data.healthGoals,
        isProfileComplete: true,
      },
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
        isProfileComplete: true,
      },
    });

    return NextResponse.json({ success: true, user: updated });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
