import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Bell,
  CalendarCheck,
  HelpCircle,
  Sparkles,
  ReceiptText,
  ArrowUpRight,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatInr } from "@/lib/utils";
import { MarkNotificationsReadButton } from "@/components/dashboard/MarkNotificationsReadButton";

export const dynamic = "force-dynamic";

export default async function DashboardOverviewPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [
    enrollmentsCount,
    upcomingClassesCount,
    upcomingConsultationsCount,
    activeSub,
    notifications,
    ordersCount,
  ] = await Promise.all([
    prisma.programEnrollment.count({
      where: { userId: user.id, status: "ACTIVE" },
    }),
    prisma.classBooking.count({
      where: { userId: user.id, status: "CONFIRMED" },
    }),
    prisma.consultationBooking.count({
      where: { userId: user.id, status: "CONFIRMED" },
    }),
    prisma.userSubscription.findFirst({
      where: { userId: user.id, status: "ACTIVE" },
      include: { pricingPlan: true },
      orderBy: { endsAt: "desc" },
    }),
    prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.order.count({ where: { userId: user.id, status: "PAID" } }),
  ]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-rose-100 bg-gradient-to-r from-brand-blush via-white to-brand-lilac p-6 shadow-card sm:p-8">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-rose">
          Welcome Back
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-brand-ink">
          Hello, {user.fullName || "Wellness Member"}
        </h1>
        <p className="mt-2 text-sm text-brand-muted">
          Track your active programs, upcoming live classes, expert
          consultations, diet plans, and subscription details in one place.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          href="/dashboard/programs"
          className="rounded-2xl border border-rose-100 bg-white p-5 shadow-card transition hover:border-brand-rose"
        >
          <Sparkles className="h-5 w-5 text-brand-rose" />
          <p className="mt-3 text-2xl font-extrabold text-brand-ink">
            {enrollmentsCount}
          </p>
          <p className="text-xs font-semibold text-brand-muted">
            Active Programs &amp; Diets
          </p>
        </Link>

        <Link
          href="/dashboard/bookings"
          className="rounded-2xl border border-rose-100 bg-white p-5 shadow-card transition hover:border-brand-lavender"
        >
          <CalendarCheck className="h-5 w-5 text-brand-lavender" />
          <p className="mt-3 text-2xl font-extrabold text-brand-ink">
            {upcomingClassesCount}
          </p>
          <p className="text-xs font-semibold text-brand-muted">
            Upcoming Fitness Classes
          </p>
        </Link>

        <Link
          href="/dashboard/bookings"
          className="rounded-2xl border border-rose-100 bg-white p-5 shadow-card transition hover:border-brand-sage"
        >
          <CalendarCheck className="h-5 w-5 text-brand-sage" />
          <p className="mt-3 text-2xl font-extrabold text-brand-ink">
            {upcomingConsultationsCount}
          </p>
          <p className="text-xs font-semibold text-brand-muted">
            Expert Consultations
          </p>
        </Link>

        <Link
          href="/dashboard/orders"
          className="rounded-2xl border border-rose-100 bg-white p-5 shadow-card transition hover:border-brand-rose"
        >
          <ReceiptText className="h-5 w-5 text-brand-rose" />
          <p className="mt-3 text-2xl font-extrabold text-brand-ink">
            {ordersCount}
          </p>
          <p className="text-xs font-semibold text-brand-muted">
            Confirmed Orders
          </p>
        </Link>
      </div>

      {/* Subscription Details */}
      <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-lavender">
              Subscription Details
            </p>
            {activeSub ? (
              <>
                <h2 className="mt-1 text-lg font-bold text-brand-ink">
                  {activeSub.pricingPlan.name} ({activeSub.status})
                </h2>
                <p className="text-xs text-brand-muted">
                  Valid until {activeSub.endsAt.toLocaleDateString("en-IN")} •{" "}
                  {formatInr(activeSub.pricingPlan.priceInr)}
                </p>
              </>
            ) : (
              <>
                <h2 className="mt-1 text-lg font-bold text-brand-ink">
                  No Active Membership Pass
                </h2>
                <p className="text-xs text-brand-muted">
                  Unlock unlimited live classes and full wellness programs with
                  a monthly or quarterly pass.
                </p>
              </>
            )}
          </div>
          <Link
            href="/pricing"
            className="inline-flex items-center gap-1 rounded-full wellness-cta-gradient px-4 py-2 text-xs font-bold text-white"
          >
            {activeSub ? "Upgrade Membership" : "Explore Memberships"}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Notifications & Help */}
      <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-brand-ink">
              <Bell className="h-4 w-4 text-brand-rose" />
              Notifications {unreadCount > 0 && `(${unreadCount} new)`}
            </h2>
            {unreadCount > 0 && <MarkNotificationsReadButton />}
          </div>

          {notifications.length === 0 ? (
            <p className="mt-4 text-xs text-brand-muted">
              No notifications yet.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {notifications.map((n) => (
                <li
                  key={n.id}
                  className={`rounded-2xl border p-3.5 text-xs ${
                    n.isRead
                      ? "border-slate-100 bg-brand-cream/40"
                      : "border-rose-200 bg-brand-blush/50"
                  }`}
                >
                  <p className="font-bold text-brand-ink">{n.title}</p>
                  <p className="mt-0.5 text-brand-muted">{n.message}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-3xl border border-emerald-100 bg-brand-mint/50 p-6 shadow-card">
          <HelpCircle className="h-6 w-6 text-brand-sage" />
          <h2 className="mt-3 text-base font-bold text-brand-ink">
            Help &amp; Support
          </h2>
          <p className="mt-2 text-xs leading-6 text-brand-muted">
            Need help rescheduling a batch, updating dietary preferences, or
            checking a refund? Reach our care team anytime.
          </p>
          <div className="mt-5 flex flex-col gap-2">
            <Link
              href="/contact"
              className="rounded-xl bg-brand-sage px-4 py-2.5 text-center text-xs font-bold text-white"
            >
              Message Care Support
            </Link>
            <Link
              href="/faq"
              className="rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-center text-xs font-semibold text-brand-ink"
            >
              Browse FAQs
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
