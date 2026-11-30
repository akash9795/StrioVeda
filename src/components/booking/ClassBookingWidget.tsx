"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Clock, ArrowUpRight } from "lucide-react";
import { formatInr } from "@/lib/utils";

interface ClassBookingWidgetProps {
  classId: string;
  title: string;
  priceInr: number;
  timeSlots: string[];
  seatsRemaining: number;
}

export function ClassBookingWidget({
  classId,
  title,
  priceInr,
  timeSlots,
  seatsRemaining,
}: ClassBookingWidgetProps) {
  const router = useRouter();
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
  const [selectedDate, setSelectedDate] = useState(tomorrow);
  const [selectedSlot, setSelectedSlot] = useState(timeSlots[0] || "07:00 AM");

  function handleProceed() {
    const params = new URLSearchParams({
      type: "FITNESS_CLASS",
      id: classId,
      date: selectedDate,
      slot: selectedSlot,
    });
    router.push(`/checkout?${params.toString()}`);
  }

  return (
    <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-wellness sm:p-8">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-rose">
            Book Monthly Live Batch
          </p>
          <p className="mt-1 text-2xl font-extrabold text-brand-ink">
            {formatInr(priceInr)}
            <span className="ml-1 text-xs font-medium text-brand-muted">
              / 30 days
            </span>
          </p>
        </div>
        <span className="rounded-full bg-brand-mint px-3 py-1 text-xs font-bold text-brand-sage">
          {seatsRemaining} spots left
        </span>
      </div>

      <div className="mt-6 space-y-4">
        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-brand-ink">
            <Calendar className="h-4 w-4 text-brand-rose" />
            Select Preferred Start Date
          </label>
          <input
            type="date"
            min={tomorrow}
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full rounded-xl border border-rose-200 bg-brand-cream/50 px-3.5 py-2.5 text-sm text-brand-ink outline-none focus:border-brand-rose"
          />
        </div>

        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-brand-ink">
            <Clock className="h-4 w-4 text-brand-lavender" />
            Select Live Time Slot
          </label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {timeSlots.map((slot) => (
              <button
                key={slot}
                type="button"
                onClick={() => setSelectedSlot(slot)}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  selectedSlot === slot
                    ? "border-brand-rose bg-brand-blush text-brand-rose"
                    : "border-slate-200 bg-white text-brand-muted hover:border-rose-200"
                }`}
              >
                {slot}
              </button>
            ))}
          </div>
        </div>
      </div>

      <button
        type="button"
        disabled={seatsRemaining <= 0}
        onClick={handleProceed}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl wellness-cta-gradient px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:opacity-95 disabled:opacity-50"
      >
        {seatsRemaining > 0
          ? `Book "${title}" & Proceed to Checkout`
          : "Batch Currently Full"}
        <ArrowUpRight className="h-4 w-4" />
      </button>
    </div>
  );
}
