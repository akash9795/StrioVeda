import { prisma } from "@/lib/prisma";

export class BookingError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export async function cancelClassBooking(bookingId: string, userId: string) {
  return prisma.$transaction(async (tx) => {
    const booking = await tx.classBooking.findUnique({
      where: { id: bookingId },
      include: { fitnessClass: true },
    });

    if (!booking || booking.userId !== userId) {
      throw new BookingError("Class booking not found", 404);
    }

    if (booking.status !== "CONFIRMED") {
      throw new BookingError(
        "Only confirmed upcoming bookings can be cancelled",
        400
      );
    }

    const updated = await tx.classBooking.update({
      where: { id: bookingId },
      data: {
        status: "CANCELLED",
        cancelledAt: new Date(),
      },
    });

    if (booking.fitnessClass.enrolledCount > 0) {
      await tx.fitnessClass.update({
        where: { id: booking.fitnessClassId },
        data: { enrolledCount: { decrement: 1 } },
      });
    }

    await tx.notification.create({
      data: {
        userId,
        title: "Class Booking Cancelled",
        message: `Your booking for ${booking.fitnessClass.title} on ${booking.scheduledDate} (${booking.timeSlot}) has been cancelled.`,
        type: "BOOKING",
      },
    });

    return updated;
  });
}

export async function cancelConsultationBooking(
  bookingId: string,
  userId: string
) {
  return prisma.$transaction(async (tx) => {
    const booking = await tx.consultationBooking.findUnique({
      where: { id: bookingId },
      include: { expert: true },
    });

    if (!booking || booking.userId !== userId) {
      throw new BookingError("Consultation booking not found", 404);
    }

    if (booking.status !== "CONFIRMED") {
      throw new BookingError(
        "Only confirmed consultations can be cancelled",
        400
      );
    }

    const updated = await tx.consultationBooking.update({
      where: { id: bookingId },
      data: {
        status: "CANCELLED",
        cancelledAt: new Date(),
      },
    });

    await tx.notification.create({
      data: {
        userId,
        title: "Consultation Cancelled",
        message: `Your consultation with ${booking.expert.name} on ${booking.scheduledDate} (${booking.timeSlot}) has been cancelled.`,
        type: "BOOKING",
      },
    });

    return updated;
  });
}
