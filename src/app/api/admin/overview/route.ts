import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await requireAdminUser();
    const [
      usersCount,
      programsCount,
      classesCount,
      paidOrdersAgg,
      pendingBookingsCount,
      recentOrders,
      inquiries,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.wellnessProgram.count(),
      prisma.fitnessClass.count(),
      prisma.order.aggregate({
        where: { status: "PAID" },
        _sum: { totalInr: true },
        _count: { id: true },
      }),
      prisma.classBooking.count({ where: { status: "CONFIRMED" } }),
      prisma.order.findMany({
        include: { user: { select: { fullName: true, phone: true } } },
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
      prisma.contactInquiry.findMany({
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
    ]);

    return NextResponse.json({
      stats: {
        usersCount,
        programsCount,
        classesCount,
        paidOrdersCount: paidOrdersAgg._count.id,
        totalRevenueInr: paidOrdersAgg._sum.totalInr || 0,
        activeBookingsCount: pendingBookingsCount,
      },
      recentOrders,
      inquiries,
    });
  } catch (error) {
    return handleApiError(error, "Failed to load admin overview");
  }
}
