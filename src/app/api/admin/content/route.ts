import { NextRequest, NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await requireAdminUser();
    const [banners, testimonials, faqs, settings] = await Promise.all([
      prisma.bannerOffer.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.testimonial.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.faqItem.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.siteSetting.findMany(),
    ]);
    return NextResponse.json({ banners, testimonials, faqs, settings });
  } catch (error) {
    return handleApiError(error, "Failed to load CMS content");
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdminUser();
    const body = await request.json();
    const entity = String(body.entity || "");

    if (entity === "banner") {
      const banner = await prisma.bannerOffer.create({
        data: {
          title: String(body.title || ""),
          subtitle: body.subtitle ? String(body.subtitle) : null,
          badgeText: body.badgeText ? String(body.badgeText) : null,
          ctaText: body.ctaText ? String(body.ctaText) : null,
          ctaLink: body.ctaLink ? String(body.ctaLink) : null,
          placement: body.placement || "ANNOUNCEMENT_BAR",
          isActive: body.isActive !== false,
        },
      });
      return NextResponse.json({ banner }, { status: 201 });
    }

    if (entity === "testimonial") {
      const testimonial = await prisma.testimonial.create({
        data: {
          authorName: String(body.authorName || ""),
          authorCity: String(body.authorCity || "India"),
          programTag: String(body.programTag || "Wellness Program"),
          quote: String(body.quote || ""),
          rating: Number(body.rating || 5),
          resultMetric: body.resultMetric ? String(body.resultMetric) : null,
          isFeatured: body.isFeatured !== false,
          isPublished: body.isPublished !== false,
        },
      });
      return NextResponse.json({ testimonial }, { status: 201 });
    }

    if (entity === "faq") {
      const faq = await prisma.faqItem.create({
        data: {
          question: String(body.question || ""),
          answer: String(body.answer || ""),
          category: String(body.category || "General"),
          sortOrder: Number(body.sortOrder || 0),
          isPublished: body.isPublished !== false,
        },
      });
      return NextResponse.json({ faq }, { status: 201 });
    }

    return NextResponse.json({ error: "Unknown content entity" }, { status: 400 });
  } catch (error) {
    return handleApiError(error, "Failed to create content item");
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdminUser();
    const body = await request.json();
    const entity = String(body.entity || "");
    const id = String(body.id || "");

    if (entity === "banner" && id) {
      const banner = await prisma.bannerOffer.update({
        where: { id },
        data: {
          ...(body.title !== undefined ? { title: String(body.title) } : {}),
          ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
        },
      });
      return NextResponse.json({ banner });
    }

    if (entity === "testimonial" && id) {
      const testimonial = await prisma.testimonial.update({
        where: { id },
        data: {
          ...(body.isPublished !== undefined
            ? { isPublished: Boolean(body.isPublished) }
            : {}),
        },
      });
      return NextResponse.json({ testimonial });
    }

    if (entity === "faq" && id) {
      const faq = await prisma.faqItem.update({
        where: { id },
        data: {
          ...(body.question !== undefined ? { question: String(body.question) } : {}),
          ...(body.answer !== undefined ? { answer: String(body.answer) } : {}),
          ...(body.isPublished !== undefined
            ? { isPublished: Boolean(body.isPublished) }
            : {}),
        },
      });
      return NextResponse.json({ faq });
    }

    if (entity === "setting" && body.key) {
      const setting = await prisma.siteSetting.upsert({
        where: { key: String(body.key) },
        update: { value: body.value },
        create: { key: String(body.key), value: body.value },
      });
      return NextResponse.json({ setting });
    }

    return NextResponse.json({ error: "Invalid update target" }, { status: 400 });
  } catch (error) {
    return handleApiError(error, "Failed to update content item");
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await requireAdminUser();
    const entity = request.nextUrl.searchParams.get("entity");
    const id = request.nextUrl.searchParams.get("id");
    if (!entity || !id) {
      return NextResponse.json(
        { error: "entity and id required" },
        { status: 400 }
      );
    }

    if (entity === "banner") {
      await prisma.bannerOffer.delete({ where: { id } });
    } else if (entity === "testimonial") {
      await prisma.testimonial.delete({ where: { id } });
    } else if (entity === "faq") {
      await prisma.faqItem.delete({ where: { id } });
    } else {
      return NextResponse.json({ error: "Unknown entity" }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, "Failed to delete content item");
  }
}
