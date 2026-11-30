import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default async function PaymentFailurePage({
  searchParams,
}: {
  searchParams: Promise<{ orderNumber?: string; reason?: string }>;
}) {
  const { orderNumber, reason } = await searchParams;

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <div className="rounded-[32px] border border-red-200 bg-white p-10 shadow-card">
        <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-600">
          <AlertTriangle className="h-9 w-9" />
        </div>
        <h1 className="mt-5 font-display text-3xl font-bold text-brand-ink">
          Payment Could Not Be Completed
        </h1>
        <p className="mt-3 text-sm leading-6 text-brand-muted">
          {reason ||
            "Your transaction was cancelled or declined by the bank. No charges were captured."}
        </p>
        {orderNumber && (
          <p className="mt-2 text-xs font-semibold text-brand-muted">
            Order Reference: {orderNumber}
          </p>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/pricing"
            className="inline-flex items-center gap-2 rounded-2xl wellness-cta-gradient px-6 py-3 text-sm font-bold text-white"
          >
            <RotateCcw className="h-4 w-4" />
            Try Again
          </Link>
          <Link
            href="/contact"
            className="rounded-2xl border border-rose-200 bg-brand-blush px-6 py-3 text-sm font-semibold text-brand-ink"
          >
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
}
