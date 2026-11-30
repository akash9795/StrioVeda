import { NextRequest, NextResponse } from "next/server";
import { getFitnessClassesList } from "@/services/catalog.service";

export async function GET(request: NextRequest) {
  const category = request.nextUrl.searchParams.get("category") || undefined;
  const classes = await getFitnessClassesList(category);
  return NextResponse.json({ classes });
}
