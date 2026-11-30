import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Sparkles, Tag } from "lucide-react";
import {
  getPricingPlansList,
  getProgramsList,
} from "@/services/catalog.service";
import { formatInr } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PricingPage() {
  const [pricingPlans, programs] = await Promise.all([
    getPricingPlansList(),
    getProgramsList(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-[32px] border border-rose-100 bg-gradient-to-br from-brand-blush via-white to-brand-lilac p-8 text-center sm:p-12">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1 text-xs font-bold uppercase tracking-wider text-brand-rose shadow-sm">
          <Tag className="h-3.5 w-3.5" />
          Transparent Plans &amp; Memberships
        </span>
        <h1 className="mt-3 font-display text-4xl font-bold text-brand-ink sm:text-5xl">
          Choose a wellness plan that{" "}
          <span className="wellness-gradient-text">grows with you</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-base leading-7 text-brand-muted">
          Flexible monthly, quarterly, half-yearly, and annual memberships—plus
          individual condition-specific programs. Apply coupon{" "}
          <strong className="text-brand-rose">STRIO10</strong> or{" "}
          <strong className="text-brand-rose">WELCOME500</strong> at checkout.
        </p>
      </div>

      {/* Subscription Cards */}
      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {pricingPlans.map((plan) => {
          const discountPercent =
            plan.compareAtPriceInr && plan.compareAtPriceInr > plan.priceInr
              ? Math.round(
                  ((plan.compareAtPriceInr - plan.priceInr) /
                    plan.compareAtPriceInr) *
                    100
                )
              : null;

          return (
            <article
              key={plan.id}
              className={`relative flex flex-col justify-between rounded-3xl border bg-white p-6 shadow-card transition hover:-translate-y-1 ${
                plan.isRecommended
                  ? "border-2 border-brand-rose shadow-wellness"
                  : "border-rose-100"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-brand-blush px-3 py-1 text-[11px] font-bold uppercase text-brand-rose">
                    {plan.billingCycle.replace("_", " ")}
                  </span>
                  {plan.badgeText && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold ${
                        plan.isRecommended
                          ? "bg-brand-rose text-white"
                          : "bg-brand-mint text-brand-sage"
                      }`}
                    >
                      {plan.isRecommended && <Sparkles className="h-3 w-3" />}
                      {plan.badgeText}
                    </span>
                  )}
                </div>

                <h2 className="mt-4 text-xl font-bold text-brand-ink">
                  {plan.name}
                </h2>
                <p className="mt-2 text-xs leading-5 text-brand-muted">
                  {plan.description}
                </p>

                <div className="mt-5 flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-brand-ink">
                    {formatInr(plan.priceInr)}
                  </span>
                  {plan.compareAtPriceInr && (
                    <span className="text-xs text-slate-400 line-through">
                      {formatInr(plan.compareAtPriceInr)}
                    </span>
                  )}
                </div>
                {discountPercent && (
                  <p className="mt-1 text-xs font-bold text-brand-sage">
                    Save {discountPercent}% • {plan.durationDays} days validity
                  </p>
                )}

                <ul className="mt-5 space-y-2.5 border-t border-rose-50 pt-5">
                  {plan.inclusions.map((inc) => (
                    <li
                      key={inc}
                      className="flex items-start gap-2 text-xs leading-5 text-brand-ink"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-sage" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href={`/checkout?type=SUBSCRIPTION&id=${plan.id}`}
                className={`mt-6 inline-flex w-full items-center justify-center gap-1.5 rounded-2xl px-5 py-3 text-sm font-bold transition ${
                  plan.isRecommended
                    ? "wellness-cta-gradient text-white shadow-sm hover:opacity-95"
                    : "border border-rose-200 bg-brand-blush text-brand-rose hover:bg-brand-rose hover:text-white"
                }`}
              >
                Choose {plan.name}
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </article>
          );
        })}
      </div>

      {/* Plan Comparison Table */}
      <div className="mt-14 overflow-hidden rounded-3xl border border-rose-100 bg-white shadow-card">
        <div className="border-b border-rose-100 bg-brand-cream/80 px-6 py-5">
          <h2 className="font-display text-2xl font-bold text-brand-ink">
            Membership Plan Comparison
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-rose-100 text-xs uppercase text-brand-muted">
                <th className="px-6 py-4 font-bold">Included Feature</th>
                {pricingPlans.map((p) => (
                  <th key={p.id} className="px-6 py-4 font-bold text-brand-ink">
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-rose-50 text-xs sm:text-sm">
              <tr>
                <td className="px-6 py-4 font-medium text-brand-ink">
                  Validity Duration
                </td>
                {pricingPlans.map((p) => (
                  <td key={p.id} className="px-6 py-4 text-brand-muted">
                    {p.durationDays} Days
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-6 py-4 font-medium text-brand-ink">
                  Unlimited Live Fitness Classes
                </td>
                {pricingPlans.map((p) => (
                  <td key={p.id} className="px-6 py-4 font-semibold text-brand-sage">
                    Included
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-6 py-4 font-medium text-brand-ink">
                  Specialized Wellness Program Access
                </td>
                {pricingPlans.map((p) => (
                  <td key={p.id} className="px-6 py-4 text-brand-muted">
                    {p.billingCycle === "MONTHLY"
                      ? "Starter Guide"
                      : p.billingCycle === "QUARTERLY"
                      ? "1 Full Program"
                      : p.billingCycle === "HALF_YEARLY"
                      ? "2 Full Programs"
                      : "All 8 Programs"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-6 py-4 font-medium text-brand-ink">
                  1-on-1 Expert Consultations
                </td>
                {pricingPlans.map((p) => (
                  <td key={p.id} className="px-6 py-4 text-brand-muted">
                    {p.billingCycle === "MONTHLY"
                      ? "1 Session"
                      : p.billingCycle === "QUARTERLY"
                      ? "3 Sessions"
                      : p.billingCycle === "HALF_YEARLY"
                      ? "12 Check-ins"
                      : "24 Sessions / yr"}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Individual Program Pricing */}
      <div className="mt-14">
        <h2 className="font-display text-2xl font-bold text-brand-ink sm:text-3xl">
          Individual Specialized Programs
        </h2>
        <p className="mt-1 text-sm text-brand-muted">
          Prefer enrolling in a single targeted program? Pick one below.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {programs.map((prog) => (
            <div
              key={prog.id}
              className="flex flex-col justify-between rounded-2xl border border-rose-100 bg-white p-5 shadow-card"
            >
              <div>
                <span className="text-[11px] font-bold uppercase text-brand-rose">
                  {prog.durationLabel}
                </span>
                <h3 className="mt-1 text-base font-bold text-brand-ink">
                  {prog.title}
                </h3>
                <p className="mt-2 text-xl font-extrabold text-brand-ink">
                  {formatInr(prog.priceInr)}
                </p>
              </div>
              <Link
                href={`/checkout?type=PROGRAM&id=${prog.id}`}
                className="mt-4 inline-flex items-center justify-center gap-1 rounded-xl border border-rose-200 bg-brand-blush py-2 text-xs font-bold text-brand-rose hover:bg-brand-rose hover:text-white"
              >
                Enroll Now
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
