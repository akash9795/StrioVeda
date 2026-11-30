import { NextRequest, NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

export async function GET() {
  try {
    await requireAdminUser();
    const plans = await prisma.pricingPlan.findMany({
      orderBy: { sortOrder: "asc" },
    });
    return NextResponse.json({ plans });
  } catch (error) {
    return handleApiError(error, "Failed to load pricing plans");
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdminUser();
    const body = await request.json();
    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json({ error: "Plan name is required" }, { status: 400 });
    }
    const plan = await prisma.pricingPlan.create({
      data: {
        slug: body.slug ? slugify(body.slug) : slugify(name),
        name,
        billingCycle: body.billingCycle || "MONTHLY",
        durationDays: Number(body.durationDays || 30),
        priceInr: Number(body.priceInr || 1499),
        compareAtPriceInr: body.compareAtPriceInr
          ? Number(body.compareAtPriceInr)
          : null,
        badgeText: body.badgeText || null,
        description: String(body.description || ""),
        inclusions: Array.isArray(body.inclusions) ? body.inclusions : [],
        isRecommended: Boolean(body.isRecommended),
        isPublished: body.isPublished !== false,
        sortOrder: Number(body.sortOrder || 0),
      },
    });
    return NextResponse.json({ plan }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Failed to create pricing plan");
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdminUser();
    const body = await request.json();
    const id = String(body.id || "");
    if (!id) {
      return NextResponse.json({ error: "Plan id required" }, { status: 400 });
    }
    const plan = await prisma.pricingPlan.update({
      where: { id },
      data: {
        ...(body.name !== undefined ? { name: String(body.name) } : {}),
        ...(body.priceInr !== undefined ? { priceInr: Number(body.priceInr) } : {}),
        ...(body.compareAtPriceInr !== undefined
          ? {
              compareAtPriceInr: body.compareAtPriceInr
                ? Number(body.compareAtPriceInr)
                : null,
            }
          : {}),
        ...(body.badgeText !== undefined ? { badgeText: body.badgeText } : {}),
        ...(body.isRecommended !== undefined
          ? { isRecommended: Boolean(body.isRecommended) }
          : {}),
        ...(body.isPublished !== undefined
          ? { isPublished: Boolean(body.isPublished) }
          : {}),
      },
    });
    return NextResponse.json({ plan });
  } catch (error) {
    return handleApiError(error, "Failed to update pricing plan");
  }
}
