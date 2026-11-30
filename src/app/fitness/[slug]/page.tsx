import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, CheckCircle2, Clock, Video } from "lucide-react";
import { getFitnessClassBySlug } from "@/services/catalog.service";
import { ClassBookingWidget } from "@/components/booking/ClassBookingWidget";

export const dynamic = "force-dynamic";

export default async function FitnessClassDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cls = await getFitnessClassBySlug(slug);
  if (!cls) {
    notFound();
  }

  const seatsRemaining = Math.max(0, cls.capacity - cls.enrolledCount);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/fitness"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-muted hover:text-brand-rose"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to All Fitness Classes
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <div className="relative h-72 w-full overflow-hidden rounded-[32px] border-4 border-white shadow-card sm:h-96">
            <Image
              src={cls.imageUrl}
              alt={cls.title}
              fill
              className="object-cover"
            />
            <div className="absolute left-5 top-5 flex gap-2">
              <span className="rounded-full bg-white/95 px-3.5 py-1 text-xs font-bold text-brand-lavender">
                {cls.category}
              </span>
              <span className="rounded-full bg-brand-ink/85 px-3.5 py-1 text-xs font-semibold text-white">
                {cls.difficulty}
              </span>
            </div>
          </div>

          <div className="rounded-3xl border border-rose-100 bg-white p-7 shadow-card">
            <h1 className="font-display text-3xl font-bold text-brand-ink">
              {cls.title}
            </h1>
            <p className="mt-3 text-sm leading-7 text-brand-muted sm:text-base">
              {cls.description}
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-brand-blush/60 p-4">
                <Clock className="h-4 w-4 text-brand-rose" />
                <p className="mt-2 text-xs text-brand-muted">Duration</p>
                <p className="text-sm font-bold text-brand-ink">
                  {cls.durationMinutes} Minutes
                </p>
              </div>
              <div className="rounded-2xl bg-brand-lilac/60 p-4">
                <Calendar className="h-4 w-4 text-brand-lavender" />
                <p className="mt-2 text-xs text-brand-muted">Schedule</p>
                <p className="text-sm font-bold text-brand-ink">
                  {cls.scheduleDays}
                </p>
              </div>
              <div className="rounded-2xl bg-brand-mint/70 p-4">
                <Video className="h-4 w-4 text-brand-sage" />
                <p className="mt-2 text-xs text-brand-muted">Format</p>
                <p className="text-sm font-bold text-brand-ink">
                  Live Online Class
                </p>
              </div>
            </div>

            <h2 className="mt-7 text-base font-bold text-brand-ink">
              Class Benefits
            </h2>
            <ul className="mt-3 space-y-2.5">
              {cls.benefits.map((b) => (
                <li
                  key={b}
                  className="flex items-start gap-2.5 text-sm text-brand-muted"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-sage" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Column: Booking Widget + Trainer Card */}
        <div className="space-y-6">
          <ClassBookingWidget
            classId={cls.id}
            title={cls.title}
            priceInr={cls.priceInr}
            timeSlots={cls.timeSlots}
            seatsRemaining={seatsRemaining}
          />

          <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-rose">
              Your Live Class Trainer
            </span>
            <div className="mt-4 flex items-center gap-4">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl">
                <Image
                  src={cls.expert.imageUrl}
                  alt={cls.expert.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <h3 className="text-base font-bold text-brand-ink">
                  {cls.expert.name}
                </h3>
                <p className="text-xs font-medium text-brand-lavender">
                  {cls.expert.title}
                </p>
                <p className="mt-1 text-xs text-brand-muted">
                  {cls.expert.qualifications} • {cls.expert.experienceYears}+ yrs
                </p>
              </div>
            </div>
            <p className="mt-4 text-xs leading-6 text-brand-muted">
              {cls.expert.bio}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
