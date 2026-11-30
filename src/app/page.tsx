import { getHomepageData } from "@/services/catalog.service";
import { HeroSection } from "@/components/home/HeroSection";
import { WellnessIntroAndStats } from "@/components/home/WellnessIntroAndStats";
import { FeaturedProgramsCarousel } from "@/components/home/FeaturedProgramsCarousel";
import { FitnessClassesCarousel } from "@/components/home/FitnessClassesCarousel";
import { PersonalizedAndNutritionSection } from "@/components/home/PersonalizedAndNutritionSection";
import { WhyChooseAndHowItWorks } from "@/components/home/WhyChooseAndHowItWorks";
import { TestimonialsAndExperts } from "@/components/home/TestimonialsAndExperts";
import { FaqAndNewsletter } from "@/components/home/FaqAndNewsletter";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getHomepageData();

  return (
    <div className="pb-6">
      <HeroSection />
      <WellnessIntroAndStats />
      <FeaturedProgramsCarousel programs={data.programs} />
      <FitnessClassesCarousel classes={data.fitnessClasses} />
      <PersonalizedAndNutritionSection nutritionPlans={data.nutritionPlans} />
      <WhyChooseAndHowItWorks />
      <TestimonialsAndExperts
        testimonials={data.testimonials}
        experts={data.experts}
      />
      <FaqAndNewsletter faqs={data.faqs} />
    </div>
  );
}
