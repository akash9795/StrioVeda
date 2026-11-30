import { NextRequest, NextResponse } from "next/server";
import { OrderServiceError, validateCouponCode } from "@/services/order.service";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const code = typeof body.code === "string" ? body.code : "";
    const subtotalInr = Number(body.subtotalInr || 0);

    if (!Number.isFinite(subtotalInr) || subtotalInr <= 0) {
      return NextResponse.json(
        { error: "Invalid order subtotal" },
        { status: 400 }
      );
    }

    const result = await validateCouponCode(code, subtotalInr);
    return NextResponse.json({
      valid: true,
      code: result.coupon.code,
      description: result.coupon.description,
      discountInr: result.discountInr,
      finalTotalInr: result.finalTotalInr,
    });
  } catch (error) {
    if (error instanceof OrderServiceError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status }
      );
    }
    return NextResponse.json(
      { error: "Unable to validate coupon" },
      { status: 500 }
    );
  }
}
