import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Leaf, CalendarCheck } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-stone-200/80 bg-brand-cream">
      {/* Subtle ambient botanical washes */}
      <div className="pointer-events-none absolute -right-24 top-0 h-[420px] w-[420px] rounded-full bg-brand-lilac/70 blur-3xl" />
      <div className="pointer-events-none absolute -left-24 bottom-0 h-[340px] w-[340px] rounded-full bg-brand-blush/80 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Left Editorial Typography */}
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-sage/20 bg-brand-mint px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-sage">
              <Leaf className="h-3.5 w-3.5" />
              Holistic Women&apos;s Health &amp; Nutrition
            </span>

            <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-brand-ink sm:text-5xl lg:text-[56px]">
              Nourish your rhythm,{" "}
              <span className="italic text-brand-rose">strengthen</span> every
              season.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-7 text-brand-muted sm:text-[17px]">
              STRIOVEDA brings together certified Indian dietitians, women-first
              live yoga &amp; strength studios, and clinical hormonal care for
              PCOS, thyroid balance, weight care, and postpartum recovery.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/programs"
                className="inline-flex items-center gap-2 rounded-full bg-brand-sage px-7 py-3.5 text-sm font-bold text-brand-cream shadow-wellness transition hover:bg-[#233f31]"
              >
                Explore Programs
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/consultations"
                className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-6 py-3.5 text-sm font-semibold text-brand-ink transition hover:border-brand-rose hover:text-brand-rose"
              >
                <CalendarCheck className="h-4 w-4 text-brand-rose" />
                Book Expert Call
              </Link>
            </div>

            {/* Numbered Editorial Index Links */}
            <div className="mt-9 grid grid-cols-2 gap-3 border-t border-stone-200/90 pt-6 sm:grid-cols-4">
              {[
                { num: "01", label: "PCOS Care", href: "/programs/pcos-pcod-wellness" },
                { num: "02", label: "Live Classes", href: "/fitness" },
                { num: "03", label: "Diet Plans", href: "/nutrition" },
                { num: "04", label: "Memberships", href: "/pricing" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group rounded-2xl border border-transparent p-2 transition hover:border-stone-200 hover:bg-white/80"
                >
                  <span className="block text-[10px] font-bold tracking-widest text-brand-rose">
                    {item.num}
                  </span>
                  <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-bold text-brand-ink group-hover:text-brand-sage">
                    {item.label}
                    <ArrowUpRight className="h-3 w-3 opacity-60 transition group-hover:translate-x-0.5" />
                  </span>
                </Link>
              ))}
            </div>

            {/* Trust Strip */}
            <div className="mt-7 flex items-center gap-3.5">
              <div className="flex -space-x-2.5">
                {[
                  "/images/expert-consultation.jpg",
                  "/images/program-yoga.jpg",
                  "/images/program-hormonal.jpg",
                ].map((src, idx) => (
                  <div
                    key={idx}
                    className="relative h-9 w-9 overflow-hidden rounded-full border-2 border-brand-cream shadow-sm"
                  >
                    <Image
                      src={src}
                      alt="STRIOVEDA member"
                      fill
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
              <p className="text-xs font-medium text-brand-muted sm:text-sm">
                Trusted by{" "}
                <strong className="font-bold text-brand-ink">
                  50,000+ women
                </strong>{" "}
                building calm, sustainable routines.
              </p>
            </div>
          </div>

          {/* Right Arch Editorial Portrait */}
          <div className="relative mx-auto w-full max-w-md">
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-[200px] rounded-b-[32px] border border-stone-200 bg-brand-linen shadow-wellness">
              <Image
                src="/images/hero-wellness.jpg"
                alt="Woman in serene sunlit STRIOVEDA wellness studio"
                fill
                priority
                className="object-cover"
              />
            </div>

            {/* Floating Editorial Pillars Card */}
            <div className="mt-4 rounded-3xl border border-stone-200 bg-white/95 p-5 shadow-card sm:absolute sm:-bottom-6 sm:-left-10 sm:mt-0 sm:w-72">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-rose">
                Guided Care Triad
              </p>
              <ul className="mt-2.5 space-y-2">
                {[
                  "Human-crafted Indian diet charts",
                  "Live women-first fitness batches",
                  "1-on-1 clinical & lifestyle check-ins",
                ].map((line) => (
                  <li
                    key={line}
                    className="flex items-center gap-2 text-xs font-medium text-brand-ink"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-brand-sage" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
