import { NextRequest, NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await requireAdminUser();
    const users = await prisma.user.findMany({
      include: {
        _count: {
          select: {
            enrollments: true,
            orders: true,
            classBookings: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ users });
  } catch (error) {
    return handleApiError(error, "Failed to load users");
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const admin = await requireAdminUser();
    const body = await request.json();
    const id = String(body.id || "");
    if (!id) {
      return NextResponse.json({ error: "User id required" }, { status: 400 });
    }
    if (id === admin.id && body.status === "SUSPENDED") {
      return NextResponse.json(
        { error: "Cannot suspend your own admin account" },
        { status: 400 }
      );
    }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...(body.status === "ACTIVE" || body.status === "SUSPENDED"
          ? { status: body.status }
          : {}),
        ...(body.role === "USER" || body.role === "ADMIN"
          ? { role: body.role }
          : {}),
      },
    });
    return NextResponse.json({ user: updated });
  } catch (error) {
    return handleApiError(error, "Failed to update user");
  }
}
