import { NextResponse } from "next/server";
import { getProgramsList } from "@/services/catalog.service";

export async function GET() {
  const programs = await getProgramsList();
  return NextResponse.json({ programs });
}
