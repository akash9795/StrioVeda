import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Clock } from "lucide-react";
import { getProgramsList } from "@/services/catalog.service";
import { formatInr } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ProgramsPage() {
  const programs = await getProgramsList();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-[32px] border border-rose-100 bg-gradient-to-br from-brand-blush via-white to-brand-lilac p-8 sm:p-12">
        <span className="inline-block rounded-full bg-white px-4 py-1 text-xs font-bold uppercase tracking-wider text-brand-rose shadow-sm">
          8 Specialized Wellness Programs
        </span>
        <h1 className="mt-3 font-display text-4xl font-bold text-brand-ink sm:text-5xl">
          Holistic programs tailored to{" "}
          <span className="wellness-gradient-text">women&apos;s health goals</span>
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-brand-muted">
          Each STRIOVEDA program pairs human nutritionist meal guidance with
          targeted workouts and coach accountability—covering PCOS/PCOD,
          Thyroid, Postpartum, Weight Care, Strength, and Mindful Yoga.
        </p>
      </div>

      <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
        {programs.map((program) => (
          <article
            key={program.id}
            className="flex flex-col overflow-hidden rounded-3xl border border-rose-100 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-wellness"
          >
            <div className="relative h-56 w-full">
              <Image
                src={program.imageUrl}
                alt={program.title}
                fill
                className="object-cover"
              />
              <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-brand-rose">
                {program.category}
              </span>
              <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-brand-ink/80 px-3 py-1 text-xs font-semibold text-white">
                <Clock className="h-3.5 w-3.5" />
                {program.durationLabel}
              </span>
            </div>

            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <h2 className="text-xl font-bold text-brand-ink">
                  {program.title}
                </h2>
                <p className="mt-2 text-sm leading-6 text-brand-muted">
                  {program.tagline}
                </p>

                <ul className="mt-4 space-y-2">
                  {program.inclusions.slice(0, 3).map((inc) => (
                    <li
                      key={inc}
                      className="flex items-start gap-2 text-xs text-brand-ink"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-sage" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-rose-50 pt-4">
                <div>
                  <span className="text-xl font-extrabold text-brand-ink">
                    {formatInr(program.priceInr)}
                  </span>
                  {program.compareAtPriceInr && (
                    <span className="ml-2 text-xs text-slate-400 line-through">
                      {formatInr(program.compareAtPriceInr)}
                    </span>
                  )}
                </div>

                <Link
                  href={`/programs/${program.slug}`}
                  className="inline-flex items-center gap-1 rounded-full wellness-cta-gradient px-4 py-2 text-xs font-bold text-white"
                >
                  View Program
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
