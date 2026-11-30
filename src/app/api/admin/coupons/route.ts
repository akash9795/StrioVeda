import { NextRequest, NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await requireAdminUser();
    const coupons = await prisma.coupon.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ coupons });
  } catch (error) {
    return handleApiError(error, "Failed to load coupons");
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdminUser();
    const body = await request.json();
    const code = String(body.code || "").trim().toUpperCase();
    if (!code) {
      return NextResponse.json({ error: "Coupon code required" }, { status: 400 });
    }

    const coupon = await prisma.coupon.create({
      data: {
        code,
        description: String(body.description || "Promotional discount"),
        discountType: body.discountType === "FLAT" ? "FLAT" : "PERCENTAGE",
        discountValue: Number(body.discountValue || 10),
        minOrderInr: Number(body.minOrderInr || 0),
        maxDiscountInr: body.maxDiscountInr ? Number(body.maxDiscountInr) : null,
        usageLimit: body.usageLimit ? Number(body.usageLimit) : null,
        expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
        isActive: body.isActive !== false,
      },
    });
    return NextResponse.json({ coupon }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Failed to create coupon");
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdminUser();
    const body = await request.json();
    const id = String(body.id || "");
    if (!id) {
      return NextResponse.json({ error: "Coupon id required" }, { status: 400 });
    }
    const coupon = await prisma.coupon.update({
      where: { id },
      data: {
        ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
        ...(body.discountValue !== undefined
          ? { discountValue: Number(body.discountValue) }
          : {}),
      },
    });
    return NextResponse.json({ coupon });
  } catch (error) {
    return handleApiError(error, "Failed to update coupon");
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await requireAdminUser();
    const id = request.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Coupon id required" }, { status: 400 });
    }
    await prisma.coupon.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, "Failed to delete coupon");
  }
}
