import { NextRequest, NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

export async function GET() {
  try {
    await requireAdminUser();
    const [classes, bookings] = await Promise.all([
      prisma.fitnessClass.findMany({
        include: { expert: { select: { id: true, name: true } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.classBooking.findMany({
        include: {
          user: { select: { fullName: true, phone: true } },
          fitnessClass: { select: { title: true, category: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
    ]);
    return NextResponse.json({ classes, bookings });
  } catch (error) {
    return handleApiError(error, "Failed to load fitness classes");
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdminUser();
    const body = await request.json();
    const title = String(body.title || "").trim();
    const expertId = String(body.expertId || "");
    if (!title || !expertId) {
      return NextResponse.json(
        { error: "Title and trainer (expertId) are required" },
        { status: 400 }
      );
    }

    const fitnessClass = await prisma.fitnessClass.create({
      data: {
        slug: body.slug ? slugify(body.slug) : slugify(title),
        title,
        category: String(body.category || "Yoga"),
        description: String(body.description || ""),
        benefits: Array.isArray(body.benefits) ? body.benefits : [],
        durationMinutes: Number(body.durationMinutes || 45),
        difficulty: String(body.difficulty || "All Levels"),
        scheduleDays: String(body.scheduleDays || "Mon – Fri"),
        timeSlots: Array.isArray(body.timeSlots)
          ? body.timeSlots
          : ["07:00 AM", "06:30 PM"],
        capacity: Number(body.capacity || 25),
        priceInr: Number(body.priceInr || 1299),
        imageUrl: String(body.imageUrl || "/images/program-yoga.jpg"),
        isPublished: body.isPublished !== false,
        isFeatured: Boolean(body.isFeatured),
        expertId,
      },
    });
    return NextResponse.json({ fitnessClass }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Failed to create fitness class");
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdminUser();
    const body = await request.json();
    const id = String(body.id || "");
    if (!id) {
      return NextResponse.json({ error: "Class id required" }, { status: 400 });
    }

    const fitnessClass = await prisma.fitnessClass.update({
      where: { id },
      data: {
        ...(body.title !== undefined ? { title: String(body.title) } : {}),
        ...(body.category !== undefined ? { category: String(body.category) } : {}),
        ...(body.scheduleDays !== undefined
          ? { scheduleDays: String(body.scheduleDays) }
          : {}),
        ...(body.timeSlots !== undefined ? { timeSlots: body.timeSlots } : {}),
        ...(body.capacity !== undefined ? { capacity: Number(body.capacity) } : {}),
        ...(body.priceInr !== undefined ? { priceInr: Number(body.priceInr) } : {}),
        ...(body.expertId !== undefined ? { expertId: String(body.expertId) } : {}),
        ...(body.isPublished !== undefined
          ? { isPublished: Boolean(body.isPublished) }
          : {}),
      },
    });
    return NextResponse.json({ fitnessClass });
  } catch (error) {
    return handleApiError(error, "Failed to update fitness class");
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await requireAdminUser();
    const id = request.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Class id required" }, { status: 400 });
    }
    await prisma.fitnessClass.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, "Failed to delete fitness class");
  }
}
