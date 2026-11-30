import { NextRequest, NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

export async function GET() {
  try {
    await requireAdminUser();
    const programs = await prisma.wellnessProgram.findMany({
      include: { expert: { select: { id: true, name: true } } },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({ programs });
  } catch (error) {
    return handleApiError(error, "Failed to load programs");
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

    const slug = body.slug ? slugify(body.slug) : slugify(title);
    const program = await prisma.wellnessProgram.create({
      data: {
        slug,
        title,
        category: String(body.category || "Holistic Wellness"),
        tagline: String(body.tagline || ""),
        description: String(body.description || ""),
        benefits: Array.isArray(body.benefits) ? body.benefits : [],
        durationLabel: String(body.durationLabel || "8 Weeks"),
        durationWeeks: Number(body.durationWeeks || 8),
        suitableFor: Array.isArray(body.suitableFor) ? body.suitableFor : [],
        inclusions: Array.isArray(body.inclusions) ? body.inclusions : [],
        priceInr: Number(body.priceInr || 4999),
        compareAtPriceInr: body.compareAtPriceInr
          ? Number(body.compareAtPriceInr)
          : null,
        imageUrl: String(body.imageUrl || "/images/hero-wellness.jpg"),
        isFeatured: Boolean(body.isFeatured),
        isPublished: body.isPublished !== false,
        sortOrder: Number(body.sortOrder || 0),
        expertId: body.expertId || null,
      },
    });
    return NextResponse.json({ program }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Failed to create program");
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdminUser();
    const body = await request.json();
    const id = String(body.id || "");
    if (!id) {
      return NextResponse.json({ error: "Program id required" }, { status: 400 });
    }

    const program = await prisma.wellnessProgram.update({
      where: { id },
      data: {
        ...(body.title !== undefined ? { title: String(body.title) } : {}),
        ...(body.category !== undefined ? { category: String(body.category) } : {}),
        ...(body.tagline !== undefined ? { tagline: String(body.tagline) } : {}),
        ...(body.description !== undefined
          ? { description: String(body.description) }
          : {}),
        ...(body.durationLabel !== undefined
          ? { durationLabel: String(body.durationLabel) }
          : {}),
        ...(body.durationWeeks !== undefined
          ? { durationWeeks: Number(body.durationWeeks) }
          : {}),
        ...(body.priceInr !== undefined ? { priceInr: Number(body.priceInr) } : {}),
        ...(body.compareAtPriceInr !== undefined
          ? {
              compareAtPriceInr: body.compareAtPriceInr
                ? Number(body.compareAtPriceInr)
                : null,
            }
          : {}),
        ...(body.imageUrl !== undefined ? { imageUrl: String(body.imageUrl) } : {}),
        ...(body.isPublished !== undefined
          ? { isPublished: Boolean(body.isPublished) }
          : {}),
        ...(body.isFeatured !== undefined
          ? { isFeatured: Boolean(body.isFeatured) }
          : {}),
        ...(body.benefits !== undefined ? { benefits: body.benefits } : {}),
        ...(body.inclusions !== undefined ? { inclusions: body.inclusions } : {}),
        ...(body.suitableFor !== undefined ? { suitableFor: body.suitableFor } : {}),
      },
    });

    return NextResponse.json({ program });
  } catch (error) {
    return handleApiError(error, "Failed to update program");
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await requireAdminUser();
    const id = request.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Program id required" }, { status: 400 });
    }
    await prisma.wellnessProgram.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, "Failed to delete program");
  }
}
