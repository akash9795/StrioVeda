import { NextRequest, NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

export async function GET() {
  try {
    await requireAdminUser();
    const plans = await prisma.nutritionPlan.findMany({
      include: { expert: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ plans });
  } catch (error) {
    return handleApiError(error, "Failed to load nutrition plans");
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdminUser();
    const body = await request.json();
    const title = String(body.title || "").trim();
    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }
    const plan = await prisma.nutritionPlan.create({
      data: {
        slug: body.slug ? slugify(body.slug) : slugify(title),
        title,
        focusArea: String(body.focusArea || "Balanced Nutrition"),
        description: String(body.description || ""),
        highlights: Array.isArray(body.highlights) ? body.highlights : [],
        mealStructure: body.mealStructure || {
          breakfast: "Custom protein-balanced breakfast",
          lunch: "Home-cooked regional thali",
          dinner: "Light nourishing bowl",
        },
        durationWeeks: Number(body.durationWeeks || 4),
        priceInr: Number(body.priceInr || 2499),
        includesConsultation: body.includesConsultation !== false,
        imageUrl: String(body.imageUrl || "/images/nutrition-bowl.jpg"),
        isPublished: body.isPublished !== false,
        expertId: body.expertId || null,
      },
    });
    return NextResponse.json({ plan }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Failed to create nutrition plan");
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
    const plan = await prisma.nutritionPlan.update({
      where: { id },
      data: {
        ...(body.title !== undefined ? { title: String(body.title) } : {}),
        ...(body.focusArea !== undefined ? { focusArea: String(body.focusArea) } : {}),
        ...(body.priceInr !== undefined ? { priceInr: Number(body.priceInr) } : {}),
        ...(body.durationWeeks !== undefined
          ? { durationWeeks: Number(body.durationWeeks) }
          : {}),
        ...(body.isPublished !== undefined
          ? { isPublished: Boolean(body.isPublished) }
          : {}),
      },
    });
    return NextResponse.json({ plan });
  } catch (error) {
    return handleApiError(error, "Failed to update nutrition plan");
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await requireAdminUser();
    const id = request.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Plan id required" }, { status: 400 });
    }
    await prisma.nutritionPlan.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, "Failed to delete nutrition plan");
  }
}
