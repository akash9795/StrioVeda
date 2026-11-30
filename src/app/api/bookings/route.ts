import { NextResponse } from "next/server";
import { AuthError, requireAuthenticatedUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await requireAuthenticatedUser();
    const [classBookings, consultations] = await Promise.all([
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
    ]);

    return NextResponse.json({ classBookings, consultations });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json(
      { error: "Failed to fetch bookings" },
      { status: 500 }
    );
  }
}
