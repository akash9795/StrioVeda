import Link from "next/link";
import { CheckCircle2, ArrowRight } from "lucide-react";

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ orderNumber?: string; item?: string }>;
}) {
  const { orderNumber, item } = await searchParams;

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <div className="rounded-[32px] border border-emerald-200 bg-white p-10 shadow-wellness">
        <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-brand-mint text-brand-sage">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h1 className="mt-5 font-display text-3xl font-bold text-brand-ink">
          Payment &amp; Booking Confirmed!
        </h1>
        <p className="mt-3 text-sm leading-6 text-brand-muted">
          Thank you for trusting STRIOVEDA with your wellness journey. Your
          enrollment and receipt are now active in your dashboard.
        </p>

        {(orderNumber || item) && (
          <div className="mt-6 rounded-2xl border border-emerald-100 bg-brand-mint/50 p-4 text-sm">
            {item && (
              <p className="font-bold text-brand-ink">Enrolled: {item}</p>
            )}
            {orderNumber && (
              <p className="mt-1 text-xs font-semibold text-brand-sage">
                Order Reference: {orderNumber}
              </p>
            )}
          </div>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-2xl wellness-cta-gradient px-6 py-3 text-sm font-bold text-white"
          >
            Go to My Dashboard
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/dashboard/orders"
            className="rounded-2xl border border-rose-200 bg-brand-blush px-6 py-3 text-sm font-semibold text-brand-ink"
          >
            View Payment Receipt
          </Link>
        </div>
      </div>
    </div>
  );
}
