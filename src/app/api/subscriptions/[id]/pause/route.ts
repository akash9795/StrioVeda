import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuthenticatedUser();
    const { id } = await context.params;

    const sub = await prisma.userSubscription.findUnique({
      where: { id },
      include: { pricingPlan: true },
    });

    if (!sub || sub.userId !== user.id) {
      return NextResponse.json(
        { error: "Subscription not found" },
        { status: 404 }
      );
    }

    if (sub.status !== "ACTIVE" && sub.status !== "PAUSED") {
      return NextResponse.json(
        { error: "Cannot pause a completed or cancelled plan" },
        { status: 400 }
      );
    }

    const nextStatus = sub.status === "PAUSED" ? "ACTIVE" : "PAUSED";
    const updated = await prisma.userSubscription.update({
      where: { id: sub.id },
      data: { status: nextStatus },
    });

    await prisma.notification.create({
      data: {
        userId: user.id,
        title:
          nextStatus === "PAUSED"
            ? "Membership Plan Paused"
            : "Membership Plan Resumed",
        message: `Your ${sub.pricingPlan.name} is now ${nextStatus.toLowerCase()}.`,
        type: "INFO",
      },
    });

    return NextResponse.json({ success: true, subscription: updated });
  } catch (error) {
    return handleApiError(error, "Failed to update subscription status");
  }
}
