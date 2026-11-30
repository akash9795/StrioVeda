import Link from "next/link";
import { redirect } from "next/navigation";
import { OrderItemType } from "@prisma/client";
import { requireAuthenticatedUser } from "@/lib/auth";
import { resolvePurchasableItem } from "@/services/order.service";
import { CheckoutClient } from "@/components/booking/CheckoutClient";

export const dynamic = "force-dynamic";

const VALID_TYPES: OrderItemType[] = [
  "PROGRAM",
  "FITNESS_CLASS",
  "NUTRITION_PLAN",
  "CONSULTATION",
  "SUBSCRIPTION",
];

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{
    type?: string;
    id?: string;
    date?: string;
    slot?: string;
    notes?: string;
  }>;
}) {
  try {
    await requireAuthenticatedUser();
  } catch {
    redirect("/login?next=/checkout");
  }

  const params = await searchParams;
  const itemType = VALID_TYPES.includes(params.type as OrderItemType)
    ? (params.type as OrderItemType)
    : null;
  const itemId = params.id;

  if (!itemType || !itemId) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-rose-100 bg-white p-10 shadow-card">
          <h1 className="font-display text-2xl font-bold text-brand-ink">
            Select a program or class to checkout
          </h1>
          <p className="mt-2 text-sm text-brand-muted">
            Browse our wellness programs, fitness classes, nutrition plans, or
            memberships to begin enrollment.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/programs"
              className="rounded-xl wellness-cta-gradient px-5 py-2.5 text-sm font-bold text-white"
            >
              Browse Programs
            </Link>
            <Link
              href="/pricing"
              className="rounded-xl border border-rose-200 bg-brand-blush px-5 py-2.5 text-sm font-semibold text-brand-ink"
            >
              View Pricing
            </Link>
          </div>
        </div>
      </div>
    );
  }

  let resolved;
  try {
    resolved = await resolvePurchasableItem(itemType, itemId);
  } catch {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-rose-100 bg-white p-10 shadow-card">
          <h1 className="font-display text-2xl font-bold text-brand-ink">
            Selected item could not be found
          </h1>
          <Link
            href="/programs"
            className="mt-5 inline-block rounded-xl wellness-cta-gradient px-5 py-2.5 text-sm font-bold text-white"
          >
            Back to Programs
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <CheckoutClient
        itemType={itemType}
        itemId={resolved.resolvedId}
        itemTitle={resolved.title}
        itemSubtitle={resolved.subtitle}
        subtotalInr={resolved.priceInr}
        bookingDate={params.date || null}
        bookingSlot={params.slot || null}
        notes={params.notes || null}
      />
    </div>
  );
}
