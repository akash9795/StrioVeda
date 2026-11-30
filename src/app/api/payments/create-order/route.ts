import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireAuthenticatedUser } from "@/lib/auth";
import { createOrderSchema } from "@/lib/validators";
import { generateOrderNumber } from "@/lib/utils";
import { prisma } from "@/lib/prisma";
import { getRazorpayClient, PaymentGatewayError } from "@/lib/razorpay";
import { getEnvConfig } from "@/lib/env";
import {
  OrderServiceError,
  resolvePurchasableItem,
  validateCouponCode,
} from "@/services/order.service";

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuthenticatedUser();
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid checkout payload" },
        { status: 400 }
      );
    }

    const { itemType, itemId, couponCode, bookingDate, bookingSlot, notes } =
      parsed.data;

    if (
      (itemType === "FITNESS_CLASS" || itemType === "CONSULTATION") &&
      (!bookingDate || !bookingSlot)
    ) {
      return NextResponse.json(
        { error: "Please select a preferred date and time slot before checkout." },
        { status: 400 }
      );
    }

    const item = await resolvePurchasableItem(itemType, itemId);
    let discountInr = 0;
    let appliedCouponCode: string | null = null;
    let totalInr = item.priceInr;

    if (couponCode && couponCode.trim().length > 0) {
      const couponResult = await validateCouponCode(couponCode, item.priceInr);
      discountInr = couponResult.discountInr;
      totalInr = couponResult.finalTotalInr;
      appliedCouponCode = couponResult.coupon.code;
    }

    const orderNumber = generateOrderNumber();
    const razorpay = getRazorpayClient();

    const rzpOrder = await razorpay.orders.create({
      amount: totalInr * 100, // paise
      currency: "INR",
      receipt: orderNumber,
      notes: {
        userId: user.id,
        itemType,
        itemId: item.resolvedId,
      },
    });

    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId: user.id,
        itemType,
        itemId: item.resolvedId,
        itemTitle: item.title,
        subtotalInr: item.priceInr,
        discountInr,
        totalInr,
        currency: "INR",
        couponCode: appliedCouponCode,
        bookingDate: bookingDate || null,
        bookingSlot: bookingSlot || null,
        notes: notes || null,
        status: "PENDING",
        razorpayOrderId: rzpOrder.id,
      },
    });

    await prisma.paymentRecord.create({
      data: {
        orderId: order.id,
        userId: user.id,
        razorpayOrderId: rzpOrder.id,
        amountInr: totalInr,
        currency: "INR",
        status: "CREATED",
      },
    });

    const { razorpayKeyId } = getEnvConfig();

    return NextResponse.json({
      success: true,
      orderId: order.id,
      orderNumber: order.orderNumber,
      razorpayOrderId: rzpOrder.id,
      razorpayKeyId,
      amountInPaise: totalInr * 100,
      currency: "INR",
      itemTitle: item.title,
      subtotalInr: item.priceInr,
      discountInr,
      totalInr,
      prefill: {
        name: user.fullName || "STRIOVEDA Member",
        email: user.email || "",
        contact: user.phone,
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
    console.error("create-order error:", error);
    return NextResponse.json(
      { error: "Failed to initiate payment order." },
      { status: 500 }
    );
  }
}
