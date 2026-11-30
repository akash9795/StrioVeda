import { NextResponse } from "next/server";
import { AuthError } from "@/lib/auth";

export function handleApiError(error: unknown, fallbackMessage: string) {
  if (error instanceof AuthError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  console.error(fallbackMessage, error);
  return NextResponse.json({ error: fallbackMessage }, { status: 500 });
}
