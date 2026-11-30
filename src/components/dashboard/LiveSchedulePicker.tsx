"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Calendar, Clock, CheckCircle2, ArrowUpRight } from "lucide-react";
import { formatInr } from "@/lib/utils";

interface ScheduleClassItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  durationMinutes: number;
  timeSlots: string[];
  priceInr: number;
  imageUrl: string;
  expert: { name: string };
}

export function LiveSchedulePicker({
  classes,
  hasActiveSubscription,
}: {
  classes: ScheduleClassItem[];
  hasActiveSubscription: boolean;
}) {
  const router = useRouter();
  const days = useMemo(() => {
    const list: Array<{ iso: string; day: string; dateNum: string; month: string }> = [];
    const base = new Date();
    for (let i = 0; i < 14; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      list.push({
        iso: d.toISOString().split("T")[0],
        day: d.toLocaleDateString("en-US", { weekday: "short" }),
        dateNum: String(d.getDate()),
        month: d.toLocaleDateString("en-US", { month: "short" }),
      });
    }
    return list;
  }, []);

  const [selectedDate, setSelectedDate] = useState(days[0].iso);
  const [selectedSlots, setSelectedSlots] = useState<Record<string, string>>({});
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleBook(cls: ScheduleClassItem) {
    const slot = selectedSlots[cls.id] || cls.timeSlots[0] || "07:00 AM";
    setFeedback(null);

    if (!hasActiveSubscription) {
      const params = new URLSearchParams({
        type: "FITNESS_CLASS",
        id: cls.id,
        date: selectedDate,
        slot,
      });
      router.push(`/checkout?${params.toString()}`);
      return;
    }

    setLoadingId(cls.id);
    try {
      const res = await fetch("/api/bookings/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fitnessClassId: cls.id,
          scheduledDate: selectedDate,
          timeSlot: slot,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: data.error || "Unable to reserve slot" });
        return;
      }
      setFeedback({
        type: "ok",
        text: `Reserved ${cls.title} for ${selectedDate} at ${slot}!`,
      });
      router.refresh();
    } catch {
      setFeedback({ type: "err", text: "Network error while booking slot." });
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* 14-Day Horizontal Date Strip */}
      <div className="flex gap-2.5 overflow-x-auto pb-2 [scrollbar-width:none]">
        {days.map((d) => {
          const active = d.iso === selectedDate;
          return (
            <button
              key={d.iso}
              type="button"
              onClick={() => setSelectedDate(d.iso)}
              className={`flex min-w-[68px] shrink-0 flex-col items-center rounded-2xl border px-3 py-2.5 transition ${
                active
                  ? "border-brand-rose bg-brand-rose text-white shadow-sm"
                  : "border-rose-100 bg-white text-brand-ink hover:border-brand-rose/40"
              }`}
            >
              <span
                className={`text-[11px] font-semibold ${
                  active ? "text-rose-100" : "text-brand-muted"
                }`}
              >
                {d.day}
              </span>
              <span className="mt-0.5 text-lg font-extrabold">{d.dateNum}</span>
              <span
                className={`text-[10px] font-bold uppercase ${
                  active ? "text-white" : "text-brand-rose"
                }`}
              >
                {d.month}
              </span>
            </button>
          );
        })}
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-2xl px-4 py-3 text-xs font-semibold ${
            feedback.type === "ok"
              ? "bg-brand-mint text-brand-sage"
              : "bg-red-50 text-red-700"
          }`}
        >
          {feedback.type === "ok" && <CheckCircle2 className="h-4 w-4" />}
          {feedback.text}
        </div>
      )}

      {/* Session Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {classes.map((cls) => {
          const activeSlot = selectedSlots[cls.id] || cls.timeSlots[0] || "07:00 AM";
          return (
            <div
              key={cls.id}
              className="flex flex-col justify-between rounded-3xl border border-rose-100 bg-white p-5 shadow-card"
            >
              <div className="flex items-start gap-4">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl">
                  <Image
                    src={cls.imageUrl}
                    alt={cls.title}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="rounded-full bg-brand-lilac px-2.5 py-0.5 text-[10px] font-bold uppercase text-brand-lavender">
                    {cls.category}
                  </span>
                  <h3 className="mt-1 truncate text-base font-bold text-brand-ink">
                    {cls.title}
                  </h3>
                  <p className="text-xs text-brand-muted">
                    By {cls.expert.name} • {cls.durationMinutes} mins
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <p className="mb-1.5 flex items-center gap-1 text-[11px] font-bold text-brand-muted">
                  <Clock className="h-3.5 w-3.5 text-brand-rose" />
                  Select Time Slot for {selectedDate}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {cls.timeSlots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() =>
                        setSelectedSlots((prev) => ({ ...prev, [cls.id]: slot }))
                      }
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                        activeSlot === slot
                          ? "border-brand-rose bg-brand-blush text-brand-rose"
                          : "border-slate-200 bg-white text-brand-muted"
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                disabled={loadingId === cls.id}
                onClick={() => handleBook(cls)}
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-2xl wellness-cta-gradient py-2.5 text-xs font-bold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60"
              >
                <Calendar className="h-3.5 w-3.5" />
                {loadingId === cls.id
                  ? "Reserving..."
                  : hasActiveSubscription
                  ? "Reserve With Membership"
                  : `Book Monthly Batch (${formatInr(cls.priceInr)})`}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
