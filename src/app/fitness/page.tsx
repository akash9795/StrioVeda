import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Calendar, Clock, Users } from "lucide-react";
import { getFitnessClassesList } from "@/services/catalog.service";
import { cn, formatInr } from "@/lib/utils";

export const dynamic = "force-dynamic";

const CATEGORIES = [
  "All",
  "Yoga",
  "Strength Training",
  "Cardio",
  "Dance Fitness",
  "Meditation",
  "Mobility & Flexibility",
];

export default async function FitnessPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const activeCategory = category || "All";
  const classes = await getFitnessClassesList(activeCategory);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-[32px] border border-violet-100 bg-gradient-to-br from-brand-lilac via-white to-brand-blush p-8 sm:p-12">
        <span className="inline-block rounded-full bg-white px-4 py-1 text-xs font-bold uppercase tracking-wider text-brand-lavender shadow-sm">
          Live Online Women&apos;s Fitness Classes
        </span>
        <h1 className="mt-3 font-display text-4xl font-bold text-brand-ink sm:text-5xl">
          Move with joy across{" "}
          <span className="wellness-gradient-text">6 live class formats</span>
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-brand-muted">
          Choose your category, pick a morning or evening time slot, and join
          small-group online sessions led by certified female trainers.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat}
              href={
                cat === "All"
                  ? "/fitness"
                  : `/fitness?category=${encodeURIComponent(cat)}`
              }
              className={cn(
                "rounded-full px-4 py-2 text-xs font-semibold transition",
                activeCategory === cat
                  ? "bg-brand-ink text-white shadow-sm"
                  : "border border-rose-200 bg-white text-brand-ink hover:border-brand-rose"
              )}
            >
              {cat}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
        {classes.map((cls) => (
          <article
            key={cls.id}
            className="flex flex-col overflow-hidden rounded-3xl border border-rose-100 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-wellness"
          >
            <div className="relative h-52 w-full">
              <Image
                src={cls.imageUrl}
                alt={cls.title}
                fill
                className="object-cover"
              />
              <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-brand-lavender">
                {cls.category}
              </span>
              <span className="absolute right-4 top-4 rounded-full bg-brand-ink/80 px-3 py-1 text-xs font-semibold text-white">
                {cls.difficulty}
              </span>
            </div>

            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <h2 className="text-xl font-bold text-brand-ink">
                  {cls.title}
                </h2>
                <p className="mt-1 text-xs font-semibold text-brand-rose">
                  Instructor: {cls.expert.name} ({cls.expert.experienceYears}+ yrs)
                </p>
                <p className="mt-2 text-sm leading-6 text-brand-muted">
                  {cls.description}
                </p>

                <div className="mt-4 space-y-1.5 text-xs text-brand-muted">
                  <p className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-brand-rose" />
                    {cls.durationMinutes} mins • {cls.onlinePlatform}
                  </p>
                  <p className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 text-brand-lavender" />
                    {cls.scheduleDays} • Slots: {cls.timeSlots.join(", ")}
                  </p>
                  <p className="flex items-center gap-2">
                    <Users className="h-3.5 w-3.5 text-brand-sage" />
                    {Math.max(0, cls.capacity - cls.enrolledCount)} seats left in current batch
                  </p>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-rose-50 pt-4">
                <div>
                  <span className="text-xl font-extrabold text-brand-ink">
                    {formatInr(cls.priceInr)}
                  </span>
                  <span className="ml-1 text-xs text-brand-muted">/ month</span>
                </div>

                <Link
                  href={`/fitness/${cls.slug}`}
                  className="inline-flex items-center gap-1 rounded-full wellness-cta-gradient px-4 py-2 text-xs font-bold text-white"
                >
                  Book a Class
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
