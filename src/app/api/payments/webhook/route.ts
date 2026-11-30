import { NextRequest, NextResponse } from "next/server";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";
import { prisma } from "@/lib/prisma";
import { fulfillPaidOrder } from "@/services/order.service";

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");

  const isValid = verifyRazorpayWebhookSignature(rawBody, signature);
  if (!isValid) {
    return NextResponse.json(
      { error: "Invalid webhook signature" },
      { status: 401 }
    );
  }

  try {
    const event = JSON.parse(rawBody) as {
      event: string;
      payload?: {
        payment?: {
          entity?: {
            id?: string;
            order_id?: string;
            method?: string;
            error_description?: string;
          };
        };
        refund?: {
          entity?: {
            id?: string;
            payment_id?: string;
            status?: string;
          };
        };
      };
    };

    const paymentEntity = event.payload?.payment?.entity;
    const refundEntity = event.payload?.refund?.entity;

    if (event.event === "payment.captured" && paymentEntity?.order_id && paymentEntity?.id) {
      const order = await prisma.order.findFirst({
        where: { razorpayOrderId: paymentEntity.order_id },
      });
      if (order) {
        await fulfillPaidOrder({
          orderId: order.id,
          razorpayOrderId: paymentEntity.order_id,
          razorpayPaymentId: paymentEntity.id,
          paymentMethod: paymentEntity.method || "razorpay_webhook",
          rawPayload: event,
        });
      }
    } else if (event.event === "payment.failed" && paymentEntity?.order_id) {
      const order = await prisma.order.findFirst({
        where: { razorpayOrderId: paymentEntity.order_id },
      });
      if (order && order.status === "PENDING") {
        await prisma.$transaction([
          prisma.order.update({
            where: { id: order.id },
            data: { status: "FAILED" },
          }),
          prisma.paymentRecord.updateMany({
            where: { orderId: order.id },
            data: {
              razorpayPaymentId: paymentEntity.id || undefined,
              status: "FAILED",
              failureReason:
                paymentEntity.error_description || "Payment failed at gateway",
              rawPayload: event,
            },
          }),
        ]);
      }
    } else if (
      (event.event === "refund.created" || event.event === "refund.processed") &&
      refundEntity?.payment_id
    ) {
      const payment = await prisma.paymentRecord.findFirst({
        where: { razorpayPaymentId: refundEntity.payment_id },
      });
      if (payment) {
        const isProcessed = event.event === "refund.processed";
        await prisma.$transaction([
          prisma.paymentRecord.update({
            where: { id: payment.id },
            data: {
              refundId: refundEntity.id,
              refundStatus: refundEntity.status || event.event,
              status: isProcessed ? "REFUNDED" : "REFUND_INITIATED",
              rawPayload: event,
            },
          }),
          ...(isProcessed
            ? [
                prisma.order.update({
                  where: { id: payment.orderId },
                  data: { status: "REFUNDED" },
                }),
              ]
            : []),
        ]);
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Razorpay webhook processing error:", error);
    return NextResponse.json(
      { error: "Webhook processing error" },
      { status: 500 }
    );
  }
}
