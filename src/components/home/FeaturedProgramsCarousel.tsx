"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { formatInr } from "@/lib/utils";

export interface ProgramCardItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  tagline: string;
  durationLabel: string;
  priceInr: number;
  compareAtPriceInr: number | null;
  imageUrl: string;
  isFeatured: boolean;
}

export function FeaturedProgramsCarousel({
  programs,
}: {
  programs: ProgramCardItem[];
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  function scrollByCards(direction: "left" | "right") {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({
      left: direction === "left" ? -360 : 360,
      behavior: "smooth",
    });
  }

  return (
    <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-block rounded-full bg-brand-blush px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-rose">
            Signature Programs
          </span>
          <h2 className="mt-2 font-display text-3xl font-semibold text-brand-ink sm:text-4xl">
            Wellness programs crafted for{" "}
            <span className="italic text-brand-rose">lasting balance</span>
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-brand-muted sm:text-base">
            Structured, expert-led programs addressing hormonal care, weight
            balance, postpartum healing, and lifelong strength.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollByCards("left")}
            aria-label="Scroll programs left"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-rose-200 bg-white text-brand-ink transition hover:border-brand-rose hover:text-brand-rose"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCards("right")}
            aria-label="Scroll programs right"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-rose-200 bg-white text-brand-ink transition hover:border-brand-rose hover:text-brand-rose"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <Link
            href="/programs"
            className="ml-2 inline-flex items-center gap-1 rounded-full border border-rose-200 bg-white px-4 py-2 text-xs font-bold text-brand-rose transition hover:bg-brand-blush"
          >
            All 8 Programs
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="mt-8 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 [scrollbar-width:none]"
      >
        {programs.map((program) => (
          <article
            key={program.id}
            className="group flex w-[310px] shrink-0 snap-start flex-col overflow-hidden rounded-3xl border border-rose-100 bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-wellness sm:w-[340px]"
          >
            <div className="relative h-52 w-full overflow-hidden">
              <Image
                src={program.imageUrl}
                alt={program.title}
                fill
                className="object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute left-4 top-4 flex items-center gap-2">
                <span className="rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-brand-rose shadow-sm">
                  {program.category}
                </span>
              </div>
              <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-brand-ink/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                <Clock className="h-3 w-3" />
                {program.durationLabel}
              </span>
            </div>

            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <h3 className="text-lg font-bold text-brand-ink group-hover:text-brand-rose">
                  {program.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-brand-muted">
                  {program.tagline}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-rose-50 pt-4">
                <div>
                  <span className="text-lg font-extrabold text-brand-ink">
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
                  className="inline-flex items-center gap-1 rounded-full bg-brand-blush px-3.5 py-2 text-xs font-bold text-brand-rose transition hover:bg-brand-rose hover:text-white"
                >
                  Explore plan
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
