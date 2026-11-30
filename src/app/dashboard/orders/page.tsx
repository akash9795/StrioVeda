import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatInr } from "@/lib/utils";
import { PauseSubscriptionButton } from "@/components/dashboard/PauseSubscriptionButton";

export const dynamic = "force-dynamic";

export default async function DashboardOrdersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [orders, payments, subscriptions] = await Promise.all([
    prisma.order.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.paymentRecord.findMany({
      where: { userId: user.id },
      include: { order: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.userSubscription.findMany({
      where: { userId: user.id },
      include: { pricingPlan: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="space-y-8">
      {/* Subscriptions */}
      <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card sm:p-8">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-2xl font-bold text-brand-ink">
            Subscription Details
          </h1>
          <Link
            href="/pricing"
            className="text-xs font-bold text-brand-rose hover:underline"
          >
            Compare Plans →
          </Link>
        </div>

        {subscriptions.length === 0 ? (
          <p className="mt-4 text-sm text-brand-muted">
            No active or past subscriptions found.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {subscriptions.map((sub) => (
              <div
                key={sub.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-100 bg-brand-cream/40 p-4"
              >
                <div>
                  <p className="text-sm font-bold text-brand-ink">
                    {sub.pricingPlan.name}
                  </p>
                  <p className="text-xs text-brand-muted">
                    {sub.startsAt.toLocaleDateString("en-IN")} –{" "}
                    {sub.endsAt.toLocaleDateString("en-IN")}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-brand-mint px-3 py-1 text-xs font-bold text-brand-sage">
                    {sub.status}
                  </span>
                  <PauseSubscriptionButton
                    subscriptionId={sub.id}
                    status={sub.status}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* My Orders */}
      <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card sm:p-8">
        <h2 className="font-display text-2xl font-bold text-brand-ink">
          My Orders
        </h2>

        {orders.length === 0 ? (
          <p className="mt-4 text-sm text-brand-muted">No orders placed yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-rose-100 text-brand-muted">
                  <th className="py-3 font-bold">Order #</th>
                  <th className="py-3 font-bold">Item</th>
                  <th className="py-3 font-bold">Amount</th>
                  <th className="py-3 font-bold">Status</th>
                  <th className="py-3 font-bold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rose-50">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 font-mono text-xs font-semibold text-brand-ink">
                      {o.orderNumber}
                    </td>
                    <td className="py-3 font-medium text-brand-ink">
                      {o.itemTitle}
                    </td>
                    <td className="py-3 font-bold text-brand-ink">
                      {formatInr(o.totalInr)}
                    </td>
                    <td className="py-3">
                      <span className="rounded-full bg-brand-blush px-2.5 py-0.5 text-[11px] font-bold text-brand-rose">
                        {o.status}
                      </span>
                    </td>
                    <td className="py-3 text-brand-muted">
                      {o.createdAt.toLocaleDateString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Payment History */}
      <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card sm:p-8">
        <h2 className="font-display text-2xl font-bold text-brand-ink">
          Payment History
        </h2>
        {payments.length === 0 ? (
          <p className="mt-4 text-sm text-brand-muted">
            No payment transactions recorded yet.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {payments.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-100 p-4 text-xs"
              >
                <div>
                  <p className="font-bold text-brand-ink">
                    {p.order.itemTitle} ({p.order.orderNumber})
                  </p>
                  <p className="mt-0.5 text-brand-muted">
                    Razorpay ID: {p.razorpayPaymentId || p.razorpayOrderId}
                  </p>
                  {p.refundStatus && (
                    <p className="mt-0.5 font-semibold text-brand-lavender">
                      Refund Status: {p.refundStatus}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-sm font-extrabold text-brand-ink">
                    {formatInr(p.amountInr)}
                  </p>
                  <span className="text-[11px] font-bold text-brand-sage">
                    {p.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
