import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, HeartHandshake, ShieldCheck, Sparkles } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid items-center gap-10 rounded-[32px] border border-rose-100 bg-white p-8 shadow-wellness lg:grid-cols-2 lg:p-12">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-blush px-4 py-1 text-xs font-bold uppercase tracking-wider text-brand-rose">
            <HeartHandshake className="h-3.5 w-3.5" />
            About STRIOVEDA
          </span>
          <h1 className="mt-4 font-display text-4xl font-bold text-brand-ink sm:text-5xl">
            Women&apos;s wellness, rooted in{" "}
            <span className="wellness-gradient-text">science &amp; empathy</span>
          </h1>
          <p className="mt-4 text-base leading-7 text-brand-muted">
            STRIOVEDA was founded to replace chaotic fitness advice and extreme
            diet charts with warm, structured, expert-guided care built
            specifically for women.
          </p>
          <p className="mt-3 text-base leading-7 text-brand-muted">
            From hormonal balance in your 20s and postpartum strength in your
            30s to metabolic resilience in your 40s and beyond, our team of
            registered dietitians, certified strength &amp; yoga coaches, and
            mindfulness mentors stand beside you every step of the way.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/programs"
              className="inline-flex items-center gap-2 rounded-2xl wellness-cta-gradient px-6 py-3 text-sm font-bold text-white"
            >
              Explore Our Programs
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/experts"
              className="inline-flex items-center gap-2 rounded-2xl border border-rose-200 bg-brand-blush px-6 py-3 text-sm font-semibold text-brand-ink"
            >
              Meet Our Care Team
            </Link>
          </div>
        </div>

        <div className="relative h-80 overflow-hidden rounded-3xl border-4 border-brand-blush sm:h-[420px]">
          <Image
            src="/images/program-yoga.jpg"
            alt="Women practicing guided yoga at STRIOVEDA"
            fill
            className="object-cover"
          />
        </div>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {[
          {
            icon: ShieldCheck,
            title: "Human-First Clinical Care",
            desc: "Every nutrition chart and workout progression is reviewed by credentialed women's health specialists—never automated guesswork.",
          },
          {
            icon: Sparkles,
            title: "Built Around Indian Households",
            desc: "Our diet plans celebrate real home-cooked meals—dal, roti, millets, seasonal sabzis, and practical protein swaps.",
          },
          {
            icon: HeartHandshake,
            title: "Consistency Without Burnout",
            desc: "Flexible morning and evening live classes let you show up calmly even during busy workdays and family commitments.",
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="rounded-3xl border border-rose-100 bg-white p-7 shadow-card"
            >
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-blush text-brand-rose">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-brand-ink">
                {card.title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-brand-muted">
                {card.desc}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
