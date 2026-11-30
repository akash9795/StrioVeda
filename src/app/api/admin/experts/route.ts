import { NextRequest, NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

export async function GET() {
  try {
    await requireAdminUser();
    const experts = await prisma.expert.findMany({
      orderBy: { experienceYears: "desc" },
    });
    return NextResponse.json({ experts });
  } catch (error) {
    return handleApiError(error, "Failed to load experts");
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdminUser();
    const body = await request.json();
    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json({ error: "Expert name required" }, { status: 400 });
    }
    const expert = await prisma.expert.create({
      data: {
        slug: body.slug ? slugify(body.slug) : slugify(name),
        name,
        roleType: body.roleType || "NUTRITIONIST",
        title: String(body.title || "Wellness Specialist"),
        qualifications: String(body.qualifications || "Certified Specialist"),
        experienceYears: Number(body.experienceYears || 5),
        specializations: Array.isArray(body.specializations)
          ? body.specializations
          : [],
        bio: String(body.bio || ""),
        consultationFeeInr: Number(body.consultationFeeInr || 699),
        imageUrl: String(body.imageUrl || "/images/expert-consultation.jpg"),
        isActive: body.isActive !== false,
      },
    });
    return NextResponse.json({ expert }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Failed to create expert");
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdminUser();
    const body = await request.json();
    const id = String(body.id || "");
    if (!id) {
      return NextResponse.json({ error: "Expert id required" }, { status: 400 });
    }
    const expert = await prisma.expert.update({
      where: { id },
      data: {
        ...(body.name !== undefined ? { name: String(body.name) } : {}),
        ...(body.title !== undefined ? { title: String(body.title) } : {}),
        ...(body.consultationFeeInr !== undefined
          ? { consultationFeeInr: Number(body.consultationFeeInr) }
          : {}),
        ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
      },
    });
    return NextResponse.json({ expert });
  } catch (error) {
    return handleApiError(error, "Failed to update expert");
  }
}
