"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Calendar, Clock, CheckCircle2, ArrowUpRight, Sparkles } from "lucide-react";
import { formatInr } from "@/lib/utils";

interface ExpertOption {
  id: string;
  slug: string;
  name: string;
  roleType: string;
  title: string;
  qualifications: string;
  experienceYears: number;
  specializations: string[];
  availableDays: string[];
  availableSlots: string[];
  consultationFeeInr: number;
  imageUrl: string;
}

export function ConsultationBookingWidget({
  experts,
  initialExpertSlug,
}: {
  experts: ExpertOption[];
  initialExpertSlug?: string;
}) {
  const router = useRouter();
  const defaultExpert =
    experts.find((e) => e.slug === initialExpertSlug) || experts[0];

  const [selectedExpertId, setSelectedExpertId] = useState(
    defaultExpert?.id || ""
  );
  const selectedExpert =
    experts.find((e) => e.id === selectedExpertId) || experts[0];

  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
  const [scheduledDate, setScheduledDate] = useState(tomorrow);
  const [timeSlot, setTimeSlot] = useState(
    selectedExpert?.availableSlots[0] || "11:30 AM"
  );
  const [bookingMode, setBookingMode] = useState<"PAID" | "FREE_INTRO">("PAID");
  const [concern, setConcern] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [confirmedId, setConfirmedId] = useState<string | null>(null);

  function handleExpertSelect(expert: ExpertOption) {
    setSelectedExpertId(expert.id);
    setTimeSlot(expert.availableSlots[0] || "11:30 AM");
    setError("");
  }

  async function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedExpert) return;
    setError("");

    if (bookingMode === "PAID") {
      const params = new URLSearchParams({
        type: "CONSULTATION",
        id: selectedExpert.id,
        date: scheduledDate,
        slot: timeSlot,
        notes: concern,
      });
      router.push(`/checkout?${params.toString()}`);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/consultations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expertId: selectedExpert.id,
          scheduledDate,
          timeSlot,
          concern,
        }),
      });
      const data = await res.json();
      if (res.status === 401) {
        router.push(
          `/login?next=${encodeURIComponent(
            `/consultations?expert=${selectedExpert.slug}`
          )}`
        );
        return;
      }
      if (!res.ok) {
        setError(data.error || "Unable to book consultation.");
        return;
      }
      setConfirmedId(data.booking.id);
    } catch {
      setError("Network error while scheduling consultation.");
    } finally {
      setLoading(false);
    }
  }

  if (!selectedExpert) {
    return (
      <div className="rounded-3xl border border-rose-100 bg-white p-8 text-center text-sm text-brand-muted">
        No experts are currently available.
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
      {/* Expert Selector */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-brand-ink">
          1. Select Your Nutritionist, Trainer or Coach
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {experts.map((exp) => {
            const active = exp.id === selectedExpert.id;
            return (
              <button
                key={exp.id}
                type="button"
                onClick={() => handleExpertSelect(exp)}
                className={`flex items-start gap-3.5 rounded-3xl border p-4 text-left transition ${
                  active
                    ? "border-brand-rose bg-brand-blush/60 shadow-card"
                    : "border-rose-100 bg-white hover:border-rose-200"
                }`}
              >
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl">
                  <Image
                    src={exp.imageUrl}
                    alt={exp.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="inline-block rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-brand-rose">
                    {exp.roleType.replace("_", " ")}
                  </span>
                  <h3 className="mt-1 truncate text-sm font-bold text-brand-ink">
                    {exp.name}
                  </h3>
                  <p className="line-clamp-1 text-xs text-brand-muted">
                    {exp.title}
                  </p>
                  <p className="mt-1.5 text-xs font-bold text-brand-sage">
                    {formatInr(exp.consultationFeeInr)} • {exp.experienceYears}+ yrs
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Booking Form */}
      <form
        onSubmit={handleConfirm}
        className="rounded-3xl border border-rose-100 bg-white p-6 shadow-wellness sm:p-8"
      >
        <h2 className="text-lg font-bold text-brand-ink">
          2. Choose Consultation Type &amp; Time Slot
        </h2>
        <p className="mt-1 text-xs text-brand-muted">
          With <strong className="text-brand-ink">{selectedExpert.name}</strong>{" "}
          ({selectedExpert.qualifications})
        </p>

        {/* Paid vs Free Discovery toggle */}
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setBookingMode("PAID")}
            className={`rounded-2xl border p-3 text-left transition ${
              bookingMode === "PAID"
                ? "border-brand-rose bg-brand-blush/70"
                : "border-slate-200 bg-white"
            }`}
          >
            <p className="text-xs font-bold text-brand-ink">
              Full 1-on-1 Session
            </p>
            <p className="mt-0.5 text-sm font-extrabold text-brand-rose">
              {formatInr(selectedExpert.consultationFeeInr)}
            </p>
            <p className="mt-0.5 text-[11px] text-brand-muted">
              45-min care plan &amp; review
            </p>
          </button>

          <button
            type="button"
            onClick={() => setBookingMode("FREE_INTRO")}
            className={`rounded-2xl border p-3 text-left transition ${
              bookingMode === "FREE_INTRO"
                ? "border-brand-sage bg-brand-mint/70"
                : "border-slate-200 bg-white"
            }`}
          >
            <p className="flex items-center gap-1 text-xs font-bold text-brand-ink">
              <Sparkles className="h-3.5 w-3.5 text-brand-sage" />
              Free Intro Call
            </p>
            <p className="mt-0.5 text-sm font-extrabold text-brand-sage">
              Complimentary
            </p>
            <p className="mt-0.5 text-[11px] text-brand-muted">
              15-min goal guidance
            </p>
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-brand-ink">
              <Calendar className="h-4 w-4 text-brand-rose" />
              Preferred Date ({selectedExpert.availableDays.join(", ")})
            </label>
            <input
              type="date"
              required
              min={tomorrow}
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              className="w-full rounded-xl border border-rose-200 bg-brand-cream/40 px-3.5 py-2.5 text-sm text-brand-ink outline-none focus:border-brand-rose"
            />
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-brand-ink">
              <Clock className="h-4 w-4 text-brand-lavender" />
              Available Time Slots
            </label>
            <div className="grid grid-cols-2 gap-2">
              {selectedExpert.availableSlots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setTimeSlot(slot)}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    timeSlot === slot
                      ? "border-brand-rose bg-brand-blush text-brand-rose"
                      : "border-slate-200 bg-white text-brand-muted"
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-brand-ink">
              Health Goal or Concern (Optional)
            </label>
            <textarea
              rows={3}
              value={concern}
              onChange={(e) => setConcern(e.target.value)}
              placeholder="E.g., PCOS nutrition guidance, postpartum core recovery, or thyroid meal timing..."
              className="w-full rounded-xl border border-rose-200 bg-brand-cream/40 px-3.5 py-2.5 text-sm text-brand-ink outline-none focus:border-brand-rose"
            />
          </div>
        </div>

        {error && (
          <p className="mt-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {error}
          </p>
        )}

        {confirmedId ? (
          <div className="mt-5 rounded-2xl border border-emerald-200 bg-brand-mint p-4">
            <p className="flex items-center gap-2 text-sm font-bold text-brand-sage">
              <CheckCircle2 className="h-5 w-5" />
              Discovery Consultation Confirmed!
            </p>
            <p className="mt-1 text-xs text-brand-ink">
              Scheduled with {selectedExpert.name} on {scheduledDate} at{" "}
              {timeSlot}.
            </p>
            <button
              type="button"
              onClick={() => router.push("/dashboard/bookings")}
              className="mt-3 text-xs font-bold text-brand-sage underline"
            >
              View in My Dashboard →
            </button>
          </div>
        ) : (
          <button
            type="submit"
            disabled={loading}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl wellness-cta-gradient px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60"
          >
            {loading
              ? "Confirming..."
              : bookingMode === "PAID"
              ? `Proceed to Checkout (${formatInr(selectedExpert.consultationFeeInr)})`
              : "Confirm Free Discovery Consultation"}
            <ArrowUpRight className="h-4 w-4" />
          </button>
        )}
      </form>
    </div>
  );
}
