import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Star, Quote } from "lucide-react";

interface TestimonialItem {
  id: string;
  authorName: string;
  authorCity: string;
  programTag: string;
  quote: string;
  rating: number;
  resultMetric: string | null;
}

interface ExpertItem {
  id: string;
  slug: string;
  name: string;
  roleType: string;
  title: string;
  experienceYears: number;
  specializations: string[];
  imageUrl: string;
}

export function TestimonialsAndExperts({
  testimonials,
  experts,
}: {
  testimonials: TestimonialItem[];
  experts: ExpertItem[];
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
      {/* Customer Testimonials */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-block rounded-full bg-brand-blush px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-rose">
            Member Stories
          </span>
          <h2 className="mt-2 font-display text-3xl font-semibold text-brand-ink sm:text-4xl">
            Real women. Gentle consistency.{" "}
            <span className="italic text-brand-sage">Lasting results.</span>
          </h2>
        </div>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {testimonials.slice(0, 4).map((t) => (
          <article
            key={t.id}
            className="flex flex-col justify-between rounded-3xl border border-rose-100 bg-white p-6 shadow-card"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex gap-0.5 text-amber-400">
                  {Array.from({ length: t.rating }).map((_, idx) => (
                    <Star key={idx} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <Quote className="h-5 w-5 text-rose-200" />
              </div>
              <p className="mt-4 text-sm leading-6 text-brand-ink">
                &ldquo;{t.quote}&rdquo;
              </p>
            </div>

            <div className="mt-5 border-t border-rose-50 pt-4">
              {t.resultMetric && (
                <p className="mb-2 inline-block rounded-full bg-brand-mint px-2.5 py-0.5 text-[11px] font-bold text-brand-sage">
                  {t.resultMetric}
                </p>
              )}
              <p className="text-sm font-bold text-brand-ink">{t.authorName}</p>
              <p className="text-xs text-brand-muted">
                {t.authorCity} • {t.programTag}
              </p>
            </div>
          </article>
        ))}
      </div>

      {/* Expert / Coach Introduction */}
      <div className="mt-16">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-block rounded-full bg-brand-lilac px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-brand-lavender">
              Meet Our Care Team
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-brand-ink sm:text-4xl">
              Guided by certified nutritionists, trainers &amp; coaches
            </h2>
          </div>

          <Link
            href="/experts"
            className="inline-flex items-center gap-1 self-start rounded-full border border-rose-200 bg-white px-4 py-2 text-xs font-bold text-brand-rose hover:bg-brand-blush sm:self-auto"
          >
            Meet All Experts
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {experts.slice(0, 4).map((expert) => (
            <article
              key={expert.id}
              className="group overflow-hidden rounded-3xl border border-rose-100 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-wellness"
            >
              <div className="relative h-56 w-full overflow-hidden">
                <Image
                  src={expert.imageUrl}
                  alt={expert.name}
                  fill
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-brand-rose">
                  {expert.roleType.replace("_", " ")}
                </span>
              </div>
              <div className="p-5">
                <h3 className="text-base font-bold text-brand-ink">
                  {expert.name}
                </h3>
                <p className="mt-0.5 text-xs font-medium text-brand-lavender">
                  {expert.title}
                </p>
                <p className="mt-2 text-xs text-brand-muted">
                  {expert.experienceYears}+ years experience
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {expert.specializations.slice(0, 2).map((spec) => (
                    <span
                      key={spec}
                      className="rounded-full bg-brand-cream px-2.5 py-0.5 text-[11px] font-medium text-brand-muted"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
                <Link
                  href={`/consultations?expert=${expert.slug}`}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1 rounded-xl border border-rose-200 bg-brand-blush py-2 text-xs font-bold text-brand-rose transition hover:bg-brand-rose hover:text-white"
                >
                  Book Consultation
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
