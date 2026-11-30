import { NextResponse } from "next/server";
import { getHomepageData } from "@/services/catalog.service";

export async function GET() {
  const data = await getHomepageData();
  return NextResponse.json(data);
}
