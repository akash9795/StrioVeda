import Link from "next/link";
import { redirect } from "next/navigation";
import { Calendar, Clock, Video } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getFitnessClassesList } from "@/services/catalog.service";
import { CancelBookingButton } from "@/components/dashboard/CancelBookingButton";
import { LiveSchedulePicker } from "@/components/dashboard/LiveSchedulePicker";

export const dynamic = "force-dynamic";

export default async function DashboardBookingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [classBookings, consultations, classes, activeSub] = await Promise.all([
    prisma.classBooking.findMany({
      where: { userId: user.id },
      include: { fitnessClass: { include: { expert: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.consultationBooking.findMany({
      where: { userId: user.id },
      include: { expert: true },
      orderBy: { createdAt: "desc" },
    }),
    getFitnessClassesList(),
    prisma.userSubscription.findFirst({
      where: {
        userId: user.id,
        status: "ACTIVE",
        endsAt: { gte: new Date() },
      },
    }),
  ]);

  return (
    <div className="space-y-8">
      {/* 14-Day Live Class Schedule Picker */}
      <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card sm:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="rounded-full bg-brand-blush px-3 py-1 text-[11px] font-bold uppercase text-brand-rose">
              14-Day Class Schedule
            </span>
            <h1 className="mt-2 font-display text-2xl font-bold text-brand-ink">
              Book a Live Session
            </h1>
            <p className="text-xs text-brand-muted">
              {activeSub
                ? "Your active membership lets you reserve live slots directly."
                : "Select a date & slot to book a monthly class batch."}
            </p>
          </div>
          <Link
            href="/fitness"
            className="rounded-full border border-rose-200 bg-brand-blush px-4 py-2 text-xs font-bold text-brand-rose"
          >
            Browse Class Details
          </Link>
        </div>

        <LiveSchedulePicker
          classes={classes}
          hasActiveSubscription={Boolean(activeSub)}
        />
      </div>

      {/* Fitness Class Bookings */}
      <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-brand-ink">
              My Booked Fitness Classes
            </h2>
            <p className="text-xs text-brand-muted">
              View upcoming live classes, join links, or cancel eligible bookings.
            </p>
          </div>
        </div>

        {classBookings.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-rose-200 p-6 text-center text-sm text-brand-muted">
            No fitness classes booked yet. Pick a date and slot above to reserve
            your spot!
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {classBookings.map((booking) => (
              <div
                key={booking.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-rose-100 bg-brand-cream/40 p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      booking.status === "CONFIRMED"
                        ? "bg-brand-mint text-brand-sage"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {booking.status}
                  </span>
                  <h3 className="mt-1.5 text-base font-bold text-brand-ink">
                    {booking.fitnessClass.title}
                  </h3>
                  <p className="text-xs text-brand-muted">
                    Trainer: {booking.fitnessClass.expert.name} •{" "}
                    {booking.fitnessClass.category}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-3 text-xs text-brand-ink">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-brand-rose" />
                      {booking.scheduledDate}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-brand-lavender" />
                      {booking.timeSlot}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {booking.status === "CONFIRMED" && (
                    <>
                      <a
                        href={booking.meetingLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-brand-sage px-3.5 py-2 text-xs font-bold text-white"
                      >
                        <Video className="h-3.5 w-3.5" />
                        Join Live Studio
                      </a>
                      <CancelBookingButton
                        bookingId={booking.id}
                        bookingType="class"
                      />
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Consultations */}
      <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-brand-ink">
              My Expert Consultations
            </h2>
            <p className="text-xs text-brand-muted">
              Scheduled 1-on-1 nutritionist, trainer, and wellness coach calls.
            </p>
          </div>
          <Link
            href="/consultations"
            className="rounded-full border border-rose-200 bg-brand-blush px-4 py-2 text-xs font-bold text-brand-rose"
          >
            Schedule New Consultation
          </Link>
        </div>

        {consultations.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-rose-200 p-6 text-center text-sm text-brand-muted">
            No consultations scheduled yet.{" "}
            <Link
              href="/consultations"
              className="font-bold text-brand-rose underline"
            >
              Book a free discovery call →
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {consultations.map((c) => (
              <div
                key={c.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-rose-100 bg-brand-cream/40 p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        c.status === "CONFIRMED"
                          ? "bg-brand-mint text-brand-sage"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {c.status}
                    </span>
                    <span className="rounded-full bg-brand-lilac px-2.5 py-0.5 text-[11px] font-bold text-brand-lavender">
                      {c.consultationType === "FREE_INTRO"
                        ? "Free Intro Call"
                        : "1-on-1 Paid Session"}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-base font-bold text-brand-ink">
                    {c.expert.name} ({c.expert.title})
                  </h3>
                  {c.concern && (
                    <p className="mt-1 text-xs text-brand-muted">
                      Focus: {c.concern}
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap gap-3 text-xs text-brand-ink">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-brand-rose" />
                      {c.scheduledDate}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-brand-lavender" />
                      {c.timeSlot}
                    </span>
                  </div>
                </div>

                {c.status === "CONFIRMED" && (
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={c.meetingLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-brand-sage px-3.5 py-2 text-xs font-bold text-white"
                    >
                      <Video className="h-3.5 w-3.5" />
                      Join Video Call
                    </a>
                    <CancelBookingButton
                      bookingId={c.id}
                      bookingType="consultation"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
