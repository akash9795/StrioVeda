import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Salad, HeartPulse, CalendarClock } from "lucide-react";
import { formatInr } from "@/lib/utils";

interface NutritionItem {
  id: string;
  slug: string;
  title: string;
  focusArea: string;
  durationWeeks: number;
  priceInr: number;
}

export function PersonalizedAndNutritionSection({
  nutritionPlans,
}: {
  nutritionPlans: NutritionItem[];
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Personalized Health Plans — Deep Botanical Sage Contrast Card */}
        <div className="rounded-[32px] bg-brand-sage p-8 text-brand-cream shadow-wellness sm:p-10">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-bold text-emerald-100">
            <HeartPulse className="h-3.5 w-3.5 text-rose-300" />
            Personalized Health Plans
          </span>
          <h2 className="mt-4 font-display text-3xl font-semibold text-white">
            Plans crafted around your real routine
          </h2>
          <p className="mt-3 text-sm leading-7 text-stone-200">
            Every woman&apos;s metabolism, cycle, and schedule is unique. After a
            one-on-one consultation, our specialists build a clear roadmap
            combining condition care, exercise pacing, and weekly habits.
          </p>

          <div className="mt-6 space-y-3">
            {[
              {
                title: "Condition-Specific Protocols",
                desc: "Structured tracks for PCOS/PCOD, Thyroid, Postpartum, and Weight Management.",
              },
              {
                title: "Flexible Morning & Evening Time Slots",
                desc: "Move between live batches effortlessly as your week evolves.",
              },
              {
                title: "Dedicated Human Accountability",
                desc: "Regular check-ins with your assigned nutritionist & coach.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="flex items-start gap-3 rounded-2xl border border-white/15 bg-white/10 p-4"
              >
                <CalendarClock className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" />
                <div>
                  <h3 className="text-sm font-bold text-white">{item.title}</h3>
                  <p className="mt-0.5 text-xs leading-5 text-stone-200">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/pricing"
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-cream px-5 py-3 text-sm font-bold text-brand-sage transition hover:bg-white"
            >
              Compare Wellness Plans
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/consultations"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
            >
              Talk to an Expert
            </Link>
          </div>
        </div>

        {/* Nutrition & Diet Plans — Warm Alabaster & Dusty Rose Card */}
        <div className="rounded-[32px] border border-stone-200 bg-white p-8 shadow-card sm:p-10">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-blush px-3.5 py-1 text-xs font-bold text-brand-rose">
                <Salad className="h-3.5 w-3.5" />
                Nutrition &amp; Diet Plans
              </span>
              <h2 className="mt-4 font-display text-3xl font-semibold text-brand-ink">
                Wholesome home-cooked nourishment
              </h2>
            </div>
            <div className="relative hidden h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-stone-200 shadow-sm sm:block">
              <Image
                src="/images/nutrition-bowl.jpg"
                alt="Balanced STRIOVEDA nutrition bowl"
                fill
                className="object-cover"
              />
            </div>
          </div>

          <p className="mt-3 text-sm leading-7 text-brand-muted">
            Practical meal charts crafted by clinical women&apos;s dietitians—no
            exotic powders, no extreme restriction. Includes PCOS-friendly and
            thyroid-focused meal planning.
          </p>

          <div className="mt-5 grid gap-3">
            {nutritionPlans.slice(0, 4).map((plan) => (
              <Link
                key={plan.id}
                href={`/nutrition#${plan.slug}`}
                className="flex items-center justify-between rounded-2xl border border-stone-200 bg-brand-cream/60 px-4 py-3.5 transition hover:border-brand-sage/40 hover:bg-brand-mint/40"
              >
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-sage" />
                  <div>
                    <p className="text-sm font-bold text-brand-ink">{plan.title}</p>
                    <p className="text-xs text-brand-muted">
                      {plan.focusArea} • {plan.durationWeeks} Weeks
                    </p>
                  </div>
                </div>
                <span className="text-sm font-extrabold text-brand-rose">
                  {formatInr(plan.priceInr)}
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-6">
            <Link
              href="/nutrition"
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-rose px-6 py-3 text-sm font-bold text-white transition hover:bg-[#8f4456]"
            >
              Explore Nutrition &amp; Diet Plans
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
