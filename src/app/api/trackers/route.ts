import { NextRequest, NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuthenticatedUser();
    const date =
      request.nextUrl.searchParams.get("date") ||
      new Date().toISOString().split("T")[0];

    const [waterLogs, weightLogs] = await Promise.all([
      prisma.waterLog.findMany({
        where: { userId: user.id, logDate: date },
        orderBy: { createdAt: "desc" },
      }),
      prisma.weightLog.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 20,
      }),
    ]);

    return NextResponse.json({ date, waterLogs, weightLogs });
  } catch (error) {
    return handleApiError(error, "Failed to load tracker logs");
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuthenticatedUser();
    const body = await request.json();
    const type = String(body.type || "");
    const logDate =
      typeof body.logDate === "string" && body.logDate
        ? body.logDate
        : new Date().toISOString().split("T")[0];

    if (type === "water") {
      const amountMl = Number(body.amountMl || 250);
      const targetMl = Number(body.targetMl || 2000);
      if (amountMl < 50 || amountMl > 2000) {
        return NextResponse.json(
          { error: "Water entry must be between 50 ml and 2000 ml" },
          { status: 400 }
        );
      }

      const entry = await prisma.waterLog.create({
        data: {
          userId: user.id,
          logDate,
          amountMl,
          targetMl,
        },
      });
      return NextResponse.json({ entry }, { status: 201 });
    }

    if (type === "weight") {
      const weightKg = Number(body.weightKg);
      if (!Number.isFinite(weightKg) || weightKg < 30 || weightKg > 200) {
        return NextResponse.json(
          { error: "Enter a valid weight between 30 kg and 200 kg" },
          { status: 400 }
        );
      }

      const entry = await prisma.$transaction(async (tx) => {
        const created = await tx.weightLog.create({
          data: {
            userId: user.id,
            logDate,
            weightKg,
            note: body.note ? String(body.note).slice(0, 120) : null,
          },
        });
        await tx.user.update({
          where: { id: user.id },
          data: { weightKg },
        });
        return created;
      });

      return NextResponse.json({ entry }, { status: 201 });
    }

    return NextResponse.json({ error: "Unknown tracker type" }, { status: 400 });
  } catch (error) {
    return handleApiError(error, "Failed to save tracker entry");
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await requireAuthenticatedUser();
    const type = request.nextUrl.searchParams.get("type");
    const id = request.nextUrl.searchParams.get("id");
    if (!type || !id) {
      return NextResponse.json(
        { error: "type and id are required" },
        { status: 400 }
      );
    }

    if (type === "water") {
      await prisma.waterLog.deleteMany({ where: { id, userId: user.id } });
    } else if (type === "weight") {
      await prisma.weightLog.deleteMany({ where: { id, userId: user.id } });
    } else {
      return NextResponse.json({ error: "Invalid type" }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, "Failed to remove tracker entry");
  }
}
