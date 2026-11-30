import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireAuthenticatedUser } from "@/lib/auth";
import {
  BookingError,
  cancelClassBooking,
  cancelConsultationBooking,
} from "@/services/booking.service";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuthenticatedUser();
    const { id } = await context.params;
    const body = await request.json().catch(() => ({}));
    const type = body?.type === "consultation" ? "consultation" : "class";

    const updated =
      type === "consultation"
        ? await cancelConsultationBooking(id, user.id)
        : await cancelClassBooking(id, user.id);

    return NextResponse.json({ success: true, booking: updated });
  } catch (error) {
    if (error instanceof AuthError || error instanceof BookingError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status }
      );
    }
    return NextResponse.json(
      { error: "Unable to cancel booking" },
      { status: 500 }
    );
  }
}
