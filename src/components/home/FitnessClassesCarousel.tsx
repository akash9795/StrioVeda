"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Calendar, Clock, Sparkles } from "lucide-react";
import { cn, formatInr } from "@/lib/utils";

export interface FitnessClassCardItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  durationMinutes: number;
  difficulty: string;
  scheduleDays: string;
  priceInr: number;
  imageUrl: string;
  expert: { name: string };
}

const CATEGORIES = [
  "All",
  "Yoga",
  "Strength Training",
  "Cardio",
  "Dance Fitness",
  "Meditation",
  "Mobility & Flexibility",
];

export function FitnessClassesCarousel({
  classes,
}: {
  classes: FitnessClassCardItem[];
}) {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filtered =
    selectedCategory === "All"
      ? classes
      : classes.filter((c) => c.category === selectedCategory);

  return (
    <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-block rounded-full bg-brand-lilac px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-lavender">
            Live Studio Batches
          </span>
          <h2 className="mt-2 font-display text-3xl font-semibold text-brand-ink sm:text-4xl">
            Movement sessions that honor{" "}
            <span className="italic text-brand-sage">real schedules</span>
          </h2>
        </div>

        <Link
          href="/fitness"
          className="inline-flex items-center gap-1 self-start rounded-full border border-violet-200 bg-white px-4 py-2 text-xs font-bold text-brand-lavender transition hover:bg-brand-lilac sm:self-auto"
        >
          View All Classes
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Category Filter Pills */}
      <div className="mt-6 flex flex-wrap gap-2">
        {CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setSelectedCategory(category)}
            className={cn(
              "rounded-full px-4 py-2 text-xs font-semibold transition",
              selectedCategory === category
                ? "bg-brand-ink text-white shadow-sm"
                : "border border-rose-100 bg-white text-brand-muted hover:border-brand-rose/40 hover:text-brand-ink"
            )}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((cls) => (
          <article
            key={cls.id}
            className="group flex flex-col overflow-hidden rounded-3xl border border-rose-100 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-wellness"
          >
            <div className="relative h-48 w-full overflow-hidden">
              <Image
                src={cls.imageUrl}
                alt={cls.title}
                fill
                className="object-cover transition duration-500 group-hover:scale-105"
              />
              <span className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-brand-lavender shadow-sm">
                <Sparkles className="h-3 w-3" />
                {cls.category}
              </span>
              <span className="absolute bottom-3 left-4 rounded-full bg-brand-ink/80 px-3 py-1 text-[11px] font-semibold text-white">
                {cls.difficulty}
              </span>
            </div>

            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <h3 className="text-lg font-bold text-brand-ink">{cls.title}</h3>
                <p className="mt-1 text-xs font-medium text-brand-rose">
                  Trainer: {cls.expert.name}
                </p>
                <p className="mt-2 line-clamp-2 text-sm text-brand-muted">
                  {cls.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-3 text-xs text-brand-muted">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-brand-rose" />
                    {cls.durationMinutes} mins
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-brand-lavender" />
                    {cls.scheduleDays}
                  </span>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-rose-50 pt-4">
                <div>
                  <span className="text-xs text-brand-muted">Monthly from </span>
                  <span className="text-lg font-extrabold text-brand-ink">
                    {formatInr(cls.priceInr)}
                  </span>
                </div>
                <Link
                  href={`/fitness/${cls.slug}`}
                  className="inline-flex items-center gap-1 rounded-full wellness-cta-gradient px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:opacity-95"
                >
                  Book Class
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
