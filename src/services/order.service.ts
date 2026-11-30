import { OrderItemType, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { addDays } from "@/lib/utils";

export class OrderServiceError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export async function validateCouponCode(
  rawCode: string,
  subtotalInr: number
) {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    throw new OrderServiceError("Coupon code cannot be empty", 400);
  }

  const coupon = await prisma.coupon.findUnique({ where: { code } });
  if (!coupon || !coupon.isActive) {
    throw new OrderServiceError("Invalid or inactive coupon code", 404);
  }

  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    throw new OrderServiceError("This coupon code has expired", 400);
  }

  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    throw new OrderServiceError("This coupon has reached its usage limit", 400);
  }

  if (subtotalInr < coupon.minOrderInr) {
    throw new OrderServiceError(
      `Minimum order of ₹${coupon.minOrderInr} is required for coupon ${code}`,
      400
    );
  }

  let discountInr = 0;
  if (coupon.discountType === "PERCENTAGE") {
    discountInr = Math.round((subtotalInr * coupon.discountValue) / 100);
    if (coupon.maxDiscountInr !== null) {
      discountInr = Math.min(discountInr, coupon.maxDiscountInr);
    }
  } else {
    discountInr = coupon.discountValue;
  }

  discountInr = Math.min(discountInr, Math.max(0, subtotalInr - 1));

  return {
    coupon,
    discountInr,
    finalTotalInr: Math.max(1, subtotalInr - discountInr),
  };
}

export async function resolvePurchasableItem(
  itemType: OrderItemType,
  itemId: string
) {
  switch (itemType) {
    case "PROGRAM": {
      const item = await prisma.wellnessProgram.findFirst({
        where: { OR: [{ id: itemId }, { slug: itemId }], isPublished: true },
      });
      if (!item) throw new OrderServiceError("Program not found", 404);
      return {
        resolvedId: item.id,
        title: item.title,
        subtitle: item.durationLabel,
        category: item.category,
        priceInr: item.priceInr,
        durationDays: item.durationWeeks * 7,
      };
    }
    case "FITNESS_CLASS": {
      const item = await prisma.fitnessClass.findFirst({
        where: { OR: [{ id: itemId }, { slug: itemId }], isPublished: true },
      });
      if (!item) throw new OrderServiceError("Fitness class not found", 404);
      if (item.enrolledCount >= item.capacity) {
        throw new OrderServiceError("This class batch is currently full", 409);
      }
      return {
        resolvedId: item.id,
        title: item.title,
        subtitle: `${item.category} • ${item.durationMinutes} mins`,
        category: item.category,
        priceInr: item.priceInr,
        durationDays: 30,
      };
    }
    case "NUTRITION_PLAN": {
      const item = await prisma.nutritionPlan.findFirst({
        where: { OR: [{ id: itemId }, { slug: itemId }], isPublished: true },
      });
      if (!item) throw new OrderServiceError("Nutrition plan not found", 404);
      return {
        resolvedId: item.id,
        title: item.title,
        subtitle: `${item.focusArea} • ${item.durationWeeks} Weeks`,
        category: item.focusArea,
        priceInr: item.priceInr,
        durationDays: item.durationWeeks * 7,
      };
    }
    case "CONSULTATION": {
      const expert = await prisma.expert.findFirst({
        where: { OR: [{ id: itemId }, { slug: itemId }], isActive: true },
      });
      if (!expert) throw new OrderServiceError("Expert not found", 404);
      return {
        resolvedId: expert.id,
        title: `1-on-1 Consultation with ${expert.name}`,
        subtitle: expert.title,
        category: expert.roleType,
        priceInr: expert.consultationFeeInr,
        durationDays: 1,
      };
    }
    case "SUBSCRIPTION": {
      const plan = await prisma.pricingPlan.findFirst({
        where: { OR: [{ id: itemId }, { slug: itemId }], isPublished: true },
      });
      if (!plan) throw new OrderServiceError("Pricing plan not found", 404);
      return {
        resolvedId: plan.id,
        title: plan.name,
        subtitle: plan.billingCycle.replace("_", " "),
        category: "Membership",
        priceInr: plan.priceInr,
        durationDays: plan.durationDays,
      };
    }
  }
}

export async function fulfillPaidOrder(params: {
  orderId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature?: string;
  paymentMethod?: string;
  rawPayload?: Prisma.InputJsonValue;
}) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: params.orderId },
    });

    if (!order) {
      throw new OrderServiceError("Order not found", 404);
    }

    // Idempotent fulfillment check
    if (order.status === "PAID") {
      return order;
    }

    const updatedOrder = await tx.order.update({
      where: { id: order.id },
      data: { status: "PAID" },
    });

    const existingPayment = await tx.paymentRecord.findFirst({
      where: { orderId: order.id, razorpayOrderId: params.razorpayOrderId },
    });

    if (existingPayment) {
      await tx.paymentRecord.update({
        where: { id: existingPayment.id },
        data: {
          razorpayPaymentId: params.razorpayPaymentId,
          razorpaySignature: params.razorpaySignature,
          method: params.paymentMethod || "razorpay",
          status: "CAPTURED",
          rawPayload: params.rawPayload,
        },
      });
    } else {
      await tx.paymentRecord.create({
        data: {
          orderId: order.id,
          userId: order.userId,
          razorpayOrderId: params.razorpayOrderId,
          razorpayPaymentId: params.razorpayPaymentId,
          razorpaySignature: params.razorpaySignature,
          amountInr: order.totalInr,
          currency: order.currency,
          method: params.paymentMethod || "razorpay",
          status: "CAPTURED",
          rawPayload: params.rawPayload,
        },
      });
    }

    if (order.couponCode) {
      await tx.coupon.updateMany({
        where: { code: order.couponCode },
        data: { usedCount: { increment: 1 } },
      });
    }

    const now = new Date();
    const resolved = await resolvePurchasableItem(order.itemType, order.itemId);

    if (order.itemType === "PROGRAM") {
      await tx.programEnrollment.create({
        data: {
          userId: order.userId,
          programId: order.itemId,
          orderId: order.id,
          title: order.itemTitle,
          category: resolved.category,
          status: "ACTIVE",
          startsAt: now,
          endsAt: addDays(now, resolved.durationDays),
          progressPercent: 5,
        },
      });
    } else if (order.itemType === "NUTRITION_PLAN") {
      await tx.programEnrollment.create({
        data: {
          userId: order.userId,
          nutritionPlanId: order.itemId,
          orderId: order.id,
          title: order.itemTitle,
          category: resolved.category,
          status: "ACTIVE",
          startsAt: now,
          endsAt: addDays(now, resolved.durationDays),
          progressPercent: 5,
        },
      });
    } else if (order.itemType === "FITNESS_CLASS") {
      await tx.classBooking.create({
        data: {
          userId: order.userId,
          fitnessClassId: order.itemId,
          orderId: order.id,
          scheduledDate:
            order.bookingDate || new Date().toISOString().split("T")[0],
          timeSlot: order.bookingSlot || "07:00 AM",
          status: "CONFIRMED",
        },
      });
      await tx.fitnessClass.update({
        where: { id: order.itemId },
        data: { enrolledCount: { increment: 1 } },
      });
    } else if (order.itemType === "CONSULTATION") {
      await tx.consultationBooking.create({
        data: {
          userId: order.userId,
          expertId: order.itemId,
          orderId: order.id,
          consultationType: "PAID_CONSULTATION",
          scheduledDate:
            order.bookingDate || new Date().toISOString().split("T")[0],
          timeSlot: order.bookingSlot || "11:30 AM",
          concern: order.notes || undefined,
          status: "CONFIRMED",
        },
      });
    } else if (order.itemType === "SUBSCRIPTION") {
      await tx.userSubscription.create({
        data: {
          userId: order.userId,
          pricingPlanId: order.itemId,
          orderId: order.id,
          status: "ACTIVE",
          startsAt: now,
          endsAt: addDays(now, resolved.durationDays),
          autoRenew: false,
        },
      });
    }

    await tx.notification.create({
      data: {
        userId: order.userId,
        title: "Enrollment & Payment Confirmed",
        message: `Your payment of ₹${order.totalInr} for ${order.itemTitle} (${order.orderNumber}) is confirmed.`,
        type: "PAYMENT",
      },
    });

    return updatedOrder;
  });
}
