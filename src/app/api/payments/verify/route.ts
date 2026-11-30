import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireAuthenticatedUser } from "@/lib/auth";
import { verifyPaymentSchema } from "@/lib/validators";
import {
  PaymentGatewayError,
  verifyRazorpayPaymentSignature,
} from "@/lib/razorpay";
import { prisma } from "@/lib/prisma";
import { fulfillPaidOrder, OrderServiceError } from "@/services/order.service";

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuthenticatedUser();
    const body = await request.json();
    const parsed = verifyPaymentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payment verification payload" },
        { status: 400 }
      );
    }

    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } =
      parsed.data;

    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order || order.userId !== user.id) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (order.razorpayOrderId !== razorpayOrderId) {
      return NextResponse.json(
        { error: "Razorpay order ID mismatch" },
        { status: 400 }
      );
    }

    const isValidSignature = verifyRazorpayPaymentSignature({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    });

    if (!isValidSignature) {
      await prisma.$transaction([
        prisma.order.update({
          where: { id: order.id },
          data: { status: "FAILED" },
        }),
        prisma.paymentRecord.updateMany({
          where: { orderId: order.id, razorpayOrderId },
          data: {
            status: "FAILED",
            failureReason: "Invalid Razorpay signature",
          },
        }),
      ]);

      return NextResponse.json(
        { error: "Payment signature verification failed." },
        { status: 400 }
      );
    }

    const fulfilled = await fulfillPaidOrder({
      orderId: order.id,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      rawPayload: body,
    });

    return NextResponse.json({
      success: true,
      order: {
        id: fulfilled.id,
        orderNumber: fulfilled.orderNumber,
        itemTitle: fulfilled.itemTitle,
        totalInr: fulfilled.totalInr,
        status: fulfilled.status,
      },
    });
  } catch (error) {
    if (
      error instanceof AuthError ||
      error instanceof OrderServiceError ||
      error instanceof PaymentGatewayError
    ) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status }
      );
    }
    console.error("verify payment error:", error);
    return NextResponse.json(
      { error: "Unable to verify payment." },
      { status: 500 }
    );
  }
}
