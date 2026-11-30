import { NextRequest, NextResponse } from "next/server";
import { contactInquirySchema } from "@/lib/validators";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = contactInquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid inquiry form" },
        { status: 400 }
      );
    }

    const inquiry = await prisma.contactInquiry.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email.toLowerCase(),
        phone: parsed.data.phone,
        subject: parsed.data.subject,
        message: parsed.data.message,
      },
    });

    return NextResponse.json({
      success: true,
      inquiryId: inquiry.id,
      message: "Thank you! Our wellness support team will reach out within 24 hours.",
    });
  } catch (error) {
    console.error("contact error:", error);
    return NextResponse.json(
      { error: "Unable to submit contact form right now." },
      { status: 500 }
    );
  }
}
