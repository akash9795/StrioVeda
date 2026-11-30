import { NextResponse } from "next/server";
import { AuthError, requireAuthenticatedUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await requireAuthenticatedUser();

    const [
      enrollments,
      classBookings,
      consultations,
      orders,
      payments,
      subscriptions,
      notifications,
    ] = await Promise.all([
      prisma.programEnrollment.findMany({
        where: { userId: user.id },
        include: { program: true, nutritionPlan: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.classBooking.findMany({
        where: { userId: user.id },
        include: { fitnessClass: { include: { expert: true } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.consultationBooking.findMany({
        where: { userId: user.id },
        include: { expert: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.order.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
      }),
      prisma.paymentRecord.findMany({
        where: { userId: user.id },
        include: { order: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.userSubscription.findMany({
        where: { userId: user.id },
        include: { pricingPlan: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.notification.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 25,
      }),
    ]);

    return NextResponse.json({
      user,
      enrollments,
      classBookings,
      consultations,
      orders,
      payments,
      subscriptions,
      notifications,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json(
      { error: "Failed to load dashboard data" },
      { status: 500 }
    );
  }
}

export async function PATCH() {
  try {
    const user = await requireAuthenticatedUser();
    await prisma.notification.updateMany({
      where: { userId: user.id, isRead: false },
      data: { isRead: true },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json(
      { error: "Failed to update notifications" },
      { status: 500 }
    );
  }
}
