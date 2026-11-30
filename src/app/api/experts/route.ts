import { NextRequest, NextResponse } from "next/server";
import { getExpertsList } from "@/services/catalog.service";

export async function GET(request: NextRequest) {
  const roleType = request.nextUrl.searchParams.get("roleType") || undefined;
  const experts = await getExpertsList(roleType);
  return NextResponse.json({ experts });
}
