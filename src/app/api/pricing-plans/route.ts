import { NextResponse } from "next/server";
import { getPricingPlansList } from "@/services/catalog.service";

export async function GET() {
  const plans = await getPricingPlansList();
  return NextResponse.json({ plans });
}
