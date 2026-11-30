import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireAuthenticatedUser } from "@/lib/auth";
import { freeConsultationSchema } from "@/lib/validators";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuthenticatedUser();
    const body = await request.json();
    const parsed = freeConsultationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid consultation request" },
        { status: 400 }
      );
    }

    const expert = await prisma.expert.findFirst({
      where: { id: parsed.data.expertId, isActive: true },
    });
    if (!expert) {
      return NextResponse.json({ error: "Expert not found" }, { status: 404 });
    }

    // Limit free intro consultation to 1 active/completed free intro per user
    const existingFree = await prisma.consultationBooking.findFirst({
      where: {
        userId: user.id,
        consultationType: "FREE_INTRO",
        status: { in: ["CONFIRMED", "COMPLETED"] },
      },
    });
    if (existingFree) {
      return NextResponse.json(
        {
          error:
            "You have already booked your complimentary intro consultation. Please book a full 1-on-1 expert session.",
        },
        { status: 409 }
      );
    }

    const booking = await prisma.consultationBooking.create({
      data: {
        userId: user.id,
        expertId: expert.id,
        consultationType: "FREE_INTRO",
        scheduledDate: parsed.data.scheduledDate,
        timeSlot: parsed.data.timeSlot,
        concern: parsed.data.concern || undefined,
        status: "CONFIRMED",
      },
      include: { expert: true },
    });

    await prisma.notification.create({
      data: {
        userId: user.id,
        title: "Free Discovery Consultation Confirmed",
        message: `Your introductory call with ${expert.name} is scheduled for ${parsed.data.scheduledDate} at ${parsed.data.timeSlot}.`,
        type: "BOOKING",
      },
    });

    return NextResponse.json({ success: true, booking });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json(
      { error: "Unable to schedule consultation" },
      { status: 500 }
    );
  }
}
