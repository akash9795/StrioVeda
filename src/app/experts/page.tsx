import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Award, Calendar, Languages } from "lucide-react";
import { getExpertsList } from "@/services/catalog.service";
import { cn, formatInr } from "@/lib/utils";

export const dynamic = "force-dynamic";

const ROLE_FILTERS = [
  { label: "All Experts", value: "ALL" },
  { label: "Nutritionists", value: "NUTRITIONIST" },
  { label: "Fitness Trainers", value: "FITNESS_TRAINER" },
  { label: "Wellness Coaches", value: "WELLNESS_COACH" },
];

export default async function ExpertsPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const { role } = await searchParams;
  const activeRole = role || "ALL";
  const experts = await getExpertsList(activeRole);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-[32px] border border-rose-100 bg-gradient-to-br from-brand-blush via-white to-brand-lilac p-8 sm:p-12">
        <span className="inline-block rounded-full bg-white px-4 py-1 text-xs font-bold uppercase tracking-wider text-brand-rose shadow-sm">
          Certified Women&apos;s Care Specialists
        </span>
        <h1 className="mt-3 font-display text-4xl font-bold text-brand-ink sm:text-5xl">
          Meet our nutritionists, trainers &amp;{" "}
          <span className="wellness-gradient-text">wellness coaches</span>
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-brand-muted">
          Every STRIOVEDA expert is credentialed, empathetic, and experienced in
          women-specific health milestones—ready to guide you 1-on-1.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          {ROLE_FILTERS.map((f) => (
            <Link
              key={f.value}
              href={f.value === "ALL" ? "/experts" : `/experts?role=${f.value}`}
              className={cn(
                "rounded-full px-4 py-2 text-xs font-semibold transition",
                activeRole === f.value
                  ? "bg-brand-ink text-white"
                  : "border border-rose-200 bg-white text-brand-ink hover:border-brand-rose"
              )}
            >
              {f.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
        {experts.map((expert) => (
          <article
            key={expert.id}
            className="flex flex-col overflow-hidden rounded-3xl border border-rose-100 bg-white shadow-card"
          >
            <div className="relative h-64 w-full">
              <Image
                src={expert.imageUrl}
                alt={expert.name}
                fill
                className="object-cover"
              />
              <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-brand-rose">
                {expert.roleType.replace("_", " ")}
              </span>
            </div>

            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <h2 className="text-xl font-bold text-brand-ink">
                  {expert.name}
                </h2>
                <p className="mt-0.5 text-xs font-semibold text-brand-lavender">
                  {expert.title}
                </p>

                <div className="mt-3 space-y-1.5 text-xs text-brand-muted">
                  <p className="flex items-center gap-2">
                    <Award className="h-3.5 w-3.5 text-brand-rose" />
                    {expert.qualifications} • {expert.experienceYears}+ yrs exp
                  </p>
                  <p className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 text-brand-lavender" />
                    Available: {expert.availableDays.join(", ")}
                  </p>
                  <p className="flex items-center gap-2">
                    <Languages className="h-3.5 w-3.5 text-brand-sage" />
                    Languages: {expert.languages.join(", ")}
                  </p>
                </div>

                <p className="mt-3 text-sm leading-6 text-brand-muted">
                  {expert.bio}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {expert.specializations.map((spec) => (
                    <span
                      key={spec}
                      className="rounded-full bg-brand-cream px-2.5 py-1 text-[11px] font-semibold text-brand-ink"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-rose-50 pt-4">
                <div>
                  <span className="text-xs text-brand-muted">1-on-1 Session </span>
                  <span className="text-lg font-extrabold text-brand-ink">
                    {formatInr(expert.consultationFeeInr)}
                  </span>
                </div>
                <Link
                  href={`/consultations?expert=${expert.slug}`}
                  className="inline-flex items-center gap-1 rounded-full wellness-cta-gradient px-4 py-2 text-xs font-bold text-white"
                >
                  Schedule Call
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
