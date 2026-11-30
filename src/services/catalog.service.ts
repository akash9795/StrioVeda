import { prisma } from "@/lib/prisma";

export async function getAnnouncementBanner() {
  return prisma.bannerOffer.findFirst({
    where: { placement: "ANNOUNCEMENT_BAR", isActive: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getHomepageData() {
  const [
    announcement,
    promoBanner,
    programs,
    fitnessClasses,
    nutritionPlans,
    experts,
    testimonials,
    faqs,
    pricingPlans,
  ] = await Promise.all([
    prisma.bannerOffer.findFirst({
      where: { placement: "ANNOUNCEMENT_BAR", isActive: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.bannerOffer.findFirst({
      where: { placement: "HERO_PROMO", isActive: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.wellnessProgram.findMany({
      where: { isPublished: true },
      include: { expert: true },
      orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }],
    }),
    prisma.fitnessClass.findMany({
      where: { isPublished: true },
      include: { expert: true },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "asc" }],
    }),
    prisma.nutritionPlan.findMany({
      where: { isPublished: true },
      include: { expert: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.expert.findMany({
      where: { isActive: true },
      orderBy: { experienceYears: "desc" },
    }),
    prisma.testimonial.findMany({
      where: { isPublished: true },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    }),
    prisma.faqItem.findMany({
      where: { isPublished: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.pricingPlan.findMany({
      where: { isPublished: true },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  return {
    announcement,
    promoBanner,
    programs,
    fitnessClasses,
    nutritionPlans,
    experts,
    testimonials,
    faqs,
    pricingPlans,
  };
}

export async function getProgramsList() {
  return prisma.wellnessProgram.findMany({
    where: { isPublished: true },
    include: { expert: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
}

export async function getProgramBySlug(slug: string) {
  return prisma.wellnessProgram.findFirst({
    where: { slug, isPublished: true },
    include: { expert: true },
  });
}

export async function getFitnessClassesList(category?: string) {
  return prisma.fitnessClass.findMany({
    where: {
      isPublished: true,
      ...(category && category !== "All" ? { category } : {}),
    },
    include: { expert: true },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "asc" }],
  });
}

export async function getFitnessClassBySlug(slug: string) {
  return prisma.fitnessClass.findFirst({
    where: { slug, isPublished: true },
    include: { expert: true },
  });
}

export async function getNutritionPlansList() {
  return prisma.nutritionPlan.findMany({
    where: { isPublished: true },
    include: { expert: true },
    orderBy: { createdAt: "asc" },
  });
}

export async function getExpertsList(roleType?: string) {
  return prisma.expert.findMany({
    where: {
      isActive: true,
      ...(roleType &&
      roleType !== "ALL" &&
      ["NUTRITIONIST", "FITNESS_TRAINER", "WELLNESS_COACH"].includes(roleType)
        ? {
            roleType: roleType as
              | "NUTRITIONIST"
              | "FITNESS_TRAINER"
              | "WELLNESS_COACH",
          }
        : {}),
    },
    orderBy: { experienceYears: "desc" },
  });
}

export async function getPricingPlansList() {
  return prisma.pricingPlan.findMany({
    where: { isPublished: true },
    orderBy: { sortOrder: "asc" },
  });
}

export async function getFaqsList() {
  return prisma.faqItem.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
}
