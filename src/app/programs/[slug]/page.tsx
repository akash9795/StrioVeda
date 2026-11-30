import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Star,
} from "lucide-react";
import { getProgramBySlug, getHomepageData } from "@/services/catalog.service";
import { formatInr } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ProgramDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const program = await getProgramBySlug(slug);
  if (!program) {
    notFound();
  }

  const { testimonials } = await getHomepageData();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/programs"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-muted hover:text-brand-rose"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to All Programs
      </Link>

      {/* Hero Split */}
      <div className="mt-6 grid gap-8 rounded-[32px] border border-rose-100 bg-white p-6 shadow-wellness lg:grid-cols-[1.15fr_0.85fr] lg:p-10">
        <div className="flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-brand-blush px-3.5 py-1 text-xs font-bold text-brand-rose">
                {program.category}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-lilac px-3.5 py-1 text-xs font-bold text-brand-lavender">
                <Clock className="h-3.5 w-3.5" />
                {program.durationLabel}
              </span>
            </div>

            <h1 className="mt-4 font-display text-3xl font-bold text-brand-ink sm:text-4xl">
              {program.title}
            </h1>
            <p className="mt-2 text-base font-medium text-brand-rose">
              {program.tagline}
            </p>
            <p className="mt-4 text-sm leading-7 text-brand-muted sm:text-base">
              {program.description}
            </p>

            {/* Benefits */}
            <div className="mt-6">
              <h2 className="text-sm font-bold uppercase tracking-wider text-brand-ink">
                Key Program Benefits
              </h2>
              <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {program.benefits.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-start gap-2 rounded-2xl border border-rose-100/80 bg-brand-cream/70 p-3 text-xs leading-5 text-brand-ink"
                  >
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brand-rose" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-rose-100 bg-brand-blush/50 p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                Complete {program.durationLabel} Program
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-brand-ink">
                  {formatInr(program.priceInr)}
                </span>
                {program.compareAtPriceInr && (
                  <span className="text-sm text-slate-400 line-through">
                    {formatInr(program.compareAtPriceInr)}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href={`/checkout?type=PROGRAM&id=${program.id}`}
                className="inline-flex items-center gap-2 rounded-2xl wellness-cta-gradient px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:scale-[1.02]"
              >
                Enroll Now
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/consultations"
                className="inline-flex items-center gap-1.5 rounded-2xl border border-rose-200 bg-white px-5 py-3.5 text-sm font-semibold text-brand-ink hover:bg-brand-blush"
              >
                Free Discovery Call
              </Link>
            </div>
          </div>
        </div>

        <div className="relative min-h-[340px] overflow-hidden rounded-3xl border-4 border-brand-blush">
          <Image
            src={program.imageUrl}
            alt={program.title}
            fill
            className="object-cover"
          />
        </div>
      </div>

      {/* Suitable Audience + Inclusions + Lead Expert */}
      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        <div className="rounded-3xl border border-rose-100 bg-white p-7 shadow-card">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-blush text-brand-rose">
            <UserCheck className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-brand-ink">
            Who This Program Is For
          </h2>
          <ul className="mt-4 space-y-3">
            {program.suitableFor.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-sm text-brand-muted"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-rose" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-3xl border border-emerald-100 bg-white p-7 shadow-card">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-mint text-brand-sage">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-brand-ink">
            What&apos;s Included
          </h2>
          <ul className="mt-4 space-y-3">
            {program.inclusions.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-sm text-brand-muted"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-sage" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {program.expert && (
          <div className="rounded-3xl border border-violet-100 bg-white p-7 shadow-card">
            <span className="inline-block rounded-full bg-brand-lilac px-3 py-1 text-[11px] font-bold uppercase text-brand-lavender">
              Lead Program Expert
            </span>
            <div className="mt-4 flex items-center gap-4">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl">
                <Image
                  src={program.expert.imageUrl}
                  alt={program.expert.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <h3 className="text-base font-bold text-brand-ink">
                  {program.expert.name}
                </h3>
                <p className="text-xs font-medium text-brand-lavender">
                  {program.expert.title}
                </p>
                <p className="mt-1 text-xs text-brand-muted">
                  {program.expert.experienceYears}+ years experience
                </p>
              </div>
            </div>
            <p className="mt-4 text-xs leading-6 text-brand-muted">
              {program.expert.bio}
            </p>
            <Link
              href={`/consultations?expert=${program.expert.slug}`}
              className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-brand-rose hover:underline"
            >
              Book 1-on-1 Session with {program.expert.name} →
            </Link>
          </div>
        )}
      </div>

      {/* Member Testimonials */}
      <div className="mt-12 rounded-[32px] border border-rose-100 bg-white p-8 shadow-card">
        <h2 className="font-display text-2xl font-bold text-brand-ink">
          Stories from women in our programs
        </h2>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {testimonials.slice(0, 2).map((t) => (
            <div
              key={t.id}
              className="rounded-2xl border border-rose-100 bg-brand-cream/60 p-5"
            >
              <div className="flex gap-0.5 text-amber-400">
                {Array.from({ length: t.rating }).map((_, idx) => (
                  <Star key={idx} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className="mt-3 text-sm leading-6 text-brand-ink">
                &ldquo;{t.quote}&rdquo;
              </p>
              <p className="mt-3 text-xs font-bold text-brand-rose">
                {t.authorName} • {t.authorCity}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
