import { NextRequest, NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await requireAdminUser();
    const orders = await prisma.order.findMany({
      include: {
        user: { select: { id: true, fullName: true, phone: true, email: true } },
        payments: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ orders });
  } catch (error) {
    return handleApiError(error, "Failed to load orders");
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdminUser();
    const body = await request.json();
    const orderId = String(body.orderId || "");
    const refundStatus = String(body.refundStatus || "REFUNDED");
    const refundId = body.refundId ? String(body.refundId) : undefined;

    if (!orderId) {
      return NextResponse.json({ error: "orderId required" }, { status: 400 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const order = await tx.order.update({
        where: { id: orderId },
        data: {
          status: refundStatus === "REFUNDED" ? "REFUNDED" : "PAID",
        },
      });

      await tx.paymentRecord.updateMany({
        where: { orderId },
        data: {
          refundStatus,
          ...(refundId ? { refundId } : {}),
          status:
            refundStatus === "REFUNDED" ? "REFUNDED" : "REFUND_INITIATED",
        },
      });

      return order;
    });

    return NextResponse.json({ order: updated });
  } catch (error) {
    return handleApiError(error, "Failed to update order refund status");
  }
}
