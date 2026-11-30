import { NextResponse } from "next/server";
import { getNutritionPlansList } from "@/services/catalog.service";

export async function GET() {
  const plans = await getNutritionPlansList();
  return NextResponse.json({ plans });
}
