import { NextRequest, NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuthenticatedUser();
    const body = await request.json();
    const fitnessClassId = String(body.fitnessClassId || "");
    const scheduledDate = String(body.scheduledDate || "");
    const timeSlot = String(body.timeSlot || "");

    if (!fitnessClassId || !scheduledDate || !timeSlot) {
      return NextResponse.json(
        { error: "fitnessClassId, scheduledDate, and timeSlot are required" },
        { status: 400 }
      );
    }

    // Verify user has an ACTIVE subscription
    const activeSub = await prisma.userSubscription.findFirst({
      where: {
        userId: user.id,
        status: "ACTIVE",
        endsAt: { gte: new Date() },
      },
    });

    if (!activeSub) {
      return NextResponse.json(
        {
          error: "ACTIVE_SUBSCRIPTION_REQUIRED",
          message:
            "Book directly via checkout or activate a STRIOVEDA membership pass to reserve unlimited live slots.",
        },
        { status: 402 }
      );
    }

    const cls = await prisma.fitnessClass.findFirst({
      where: { id: fitnessClassId, isPublished: true },
    });
    if (!cls) {
      return NextResponse.json(
        { error: "Fitness class not found" },
        { status: 404 }
      );
    }

    if (cls.enrolledCount >= cls.capacity) {
      return NextResponse.json(
        { error: "This batch is currently full" },
        { status: 409 }
      );
    }

    const existing = await prisma.classBooking.findFirst({
      where: {
        userId: user.id,
        fitnessClassId,
        scheduledDate,
        timeSlot,
        status: "CONFIRMED",
      },
    });
    if (existing) {
      return NextResponse.json(
        { error: "You have already booked this slot" },
        { status: 409 }
      );
    }

    const booking = await prisma.$transaction(async (tx) => {
      const created = await tx.classBooking.create({
        data: {
          userId: user.id,
          fitnessClassId,
          scheduledDate,
          timeSlot,
          status: "CONFIRMED",
        },
        include: { fitnessClass: true },
      });
      await tx.fitnessClass.update({
        where: { id: fitnessClassId },
        data: { enrolledCount: { increment: 1 } },
      });
      await tx.notification.create({
        data: {
          userId: user.id,
          title: "Live Session Reserved",
          message: `Booked ${cls.title} on ${scheduledDate} at ${timeSlot}.`,
          type: "BOOKING",
        },
      });
      return created;
    });

    return NextResponse.json({ success: true, booking }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Unable to book live session");
  }
}
