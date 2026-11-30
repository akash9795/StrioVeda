import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Salad, Stethoscope, Utensils } from "lucide-react";
import { getNutritionPlansList } from "@/services/catalog.service";
import { formatInr } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function NutritionPage() {
  const plans = await getNutritionPlansList();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="grid items-center gap-8 rounded-[32px] border border-emerald-100 bg-gradient-to-br from-brand-mint/70 via-white to-brand-cream p-8 shadow-card lg:grid-cols-[1.2fr_0.8fr] lg:p-12">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1 text-xs font-bold uppercase tracking-wider text-brand-sage shadow-sm">
            <Salad className="h-3.5 w-3.5" />
            Nutrition &amp; Diet Plans
          </span>
          <h1 className="mt-3 font-display text-4xl font-bold text-brand-ink sm:text-5xl">
            Human-crafted meal plans built for{" "}
            <span className="wellness-gradient-text">Indian kitchens</span>
          </h1>
          <p className="mt-4 text-base leading-7 text-brand-muted">
            No generic templates or crash diets. Our registered nutritionists
            design weekly balanced meal plans around your regional flavors,
            PCOS/thyroid needs, and work routine—supported by 1-on-1 dietitian
            consultations.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/consultations"
              className="inline-flex items-center gap-2 rounded-2xl bg-brand-sage px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-800"
            >
              <Stethoscope className="h-4 w-4" />
              Book Nutritionist Consultation
            </Link>
            <a
              href="#diet-plans"
              className="inline-flex items-center gap-1.5 rounded-2xl border border-emerald-200 bg-white px-5 py-3 text-sm font-semibold text-brand-ink hover:bg-brand-mint"
            >
              Browse Diet Plans
            </a>
          </div>
        </div>

        <div className="relative h-64 overflow-hidden rounded-3xl border-4 border-white shadow-wellness sm:h-80">
          <Image
            src="/images/nutrition-bowl.jpg"
            alt="Wholesome balanced nutrition bowl"
            fill
            className="object-cover"
          />
        </div>
      </div>

      {/* Diet Plan Cards */}
      <div id="diet-plans" className="mt-12 space-y-8">
        {plans.map((plan) => {
          const mealObj = (plan.mealStructure || {}) as Record<string, string>;
          return (
            <article
              key={plan.id}
              id={plan.slug}
              className="grid gap-8 rounded-[32px] border border-rose-100 bg-white p-6 shadow-card lg:grid-cols-[1fr_1.15fr] lg:p-8"
            >
              <div className="flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-brand-mint px-3 py-1 text-xs font-bold text-brand-sage">
                      {plan.focusArea}
                    </span>
                    <span className="rounded-full bg-brand-blush px-3 py-1 text-xs font-bold text-brand-rose">
                      {plan.durationWeeks} Weeks
                    </span>
                    {plan.includesConsultation && (
                      <span className="rounded-full bg-brand-lilac px-3 py-1 text-xs font-bold text-brand-lavender">
                        Includes Nutritionist Consultation
                      </span>
                    )}
                  </div>

                  <h2 className="mt-4 font-display text-2xl font-bold text-brand-ink sm:text-3xl">
                    {plan.title}
                  </h2>
                  <p className="mt-2 text-sm leading-7 text-brand-muted">
                    {plan.description}
                  </p>

                  <ul className="mt-5 space-y-2.5">
                    {plan.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-brand-ink"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-sage" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-rose-50 pt-5">
                  <div>
                    <span className="text-2xl font-extrabold text-brand-ink">
                      {formatInr(plan.priceInr)}
                    </span>
                    {plan.compareAtPriceInr && (
                      <span className="ml-2 text-xs text-slate-400 line-through">
                        {formatInr(plan.compareAtPriceInr)}
                      </span>
                    )}
                    {plan.expert && (
                      <p className="mt-0.5 text-xs text-brand-muted">
                        Curated by {plan.expert.name}
                      </p>
                    )}
                  </div>
                  <Link
                    href={`/checkout?type=NUTRITION_PLAN&id=${plan.id}`}
                    className="inline-flex items-center gap-2 rounded-2xl wellness-cta-gradient px-6 py-3 text-sm font-bold text-white shadow-sm"
                  >
                    Enroll in Diet Plan
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              {/* Balanced Meal Planning Sample */}
              <div className="rounded-3xl border border-emerald-100 bg-brand-cream/70 p-6">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-sage">
                  <Utensils className="h-4 w-4" />
                  Sample Daily Balanced Meal Framework
                </div>
                <div className="mt-4 space-y-3">
                  {Object.entries(mealObj).map(([slot, desc]) => (
                    <div
                      key={slot}
                      className="rounded-2xl border border-emerald-100/80 bg-white px-4 py-3"
                    >
                      <p className="text-[11px] font-bold uppercase tracking-wider text-brand-rose">
                        {slot}
                      </p>
                      <p className="mt-0.5 text-xs leading-5 text-brand-ink">
                        {desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
