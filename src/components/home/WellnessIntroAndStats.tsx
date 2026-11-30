import Link from "next/link";
import { HeartHandshake, ShieldCheck, Clock, Sparkles } from "lucide-react";

export function WellnessIntroAndStats() {
  const stats = [
    { label: "Women Empowered", value: "50,000+", accent: "text-brand-sage" },
    { label: "Certified Experts", value: "120+", accent: "text-brand-rose" },
    { label: "Live Monthly Classes", value: "1,800+", accent: "text-brand-lavender" },
    { label: "Member Consistency", value: "96%", accent: "text-brand-sage" },
  ];

  return (
    <section className="border-b border-stone-200/80 bg-brand-linen/70 py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-sage shadow-sm">
              <HeartHandshake className="h-3.5 w-3.5 text-brand-rose" />
              Built Exclusively For Women
            </span>
            <h2 className="mt-3 font-display text-3xl font-semibold text-brand-ink sm:text-4xl">
              Thoughtful care for every phase of a woman&apos;s life
            </h2>
            <p className="mt-3 text-sm leading-7 text-brand-muted sm:text-base">
              Women&apos;s health is never one-size-fits-all. Whether you are
              managing PCOS or thyroid symptoms, rebuilding postpartum strength,
              or establishing calmer daily movement, STRIOVEDA unites kitchen-friendly
              Indian nutrition with compassionate, live expert guidance.
            </p>
            <div className="mt-5 flex flex-wrap gap-3 text-xs font-semibold text-brand-ink">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3.5 py-1.5">
                <ShieldCheck className="h-4 w-4 text-brand-sage" />
                Certified Human Dietitians
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3.5 py-1.5">
                <Clock className="h-4 w-4 text-brand-rose" />
                Flexible Morning &amp; Evening Batches
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3.5 py-1.5">
                <Sparkles className="h-4 w-4 text-brand-lavender" />
                Zero Crash Diets
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 divide-x divide-y divide-stone-200 overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-card">
            {stats.map((stat) => (
              <div key={stat.label} className="p-6 text-center">
                <p
                  className={`font-display text-3xl font-bold sm:text-4xl ${stat.accent}`}
                >
                  {stat.value}
                </p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <Link
            href="/about"
            className="text-xs font-bold uppercase tracking-wider text-brand-sage hover:underline"
          >
            Read our philosophy →
          </Link>
        </div>
      </div>
    </section>
  );
}
