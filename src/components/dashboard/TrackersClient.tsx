"use client";

import { useCallback, useEffect, useState } from "react";
import { Droplets, Scale, Plus, Trash2, Calendar } from "lucide-react";

interface WaterEntry {
  id: string;
  logDate: string;
  amountMl: number;
  targetMl: number;
  createdAt: string;
}

interface WeightEntry {
  id: string;
  logDate: string;
  weightKg: number;
  note: string | null;
}

export function TrackersClient({ initialWeightKg }: { initialWeightKg: number }) {
  const today = new Date().toISOString().split("T")[0];
  const [logDate, setLogDate] = useState(today);
  const [targetMl, setTargetMl] = useState(2000);
  const [waterLogs, setWaterLogs] = useState<WaterEntry[]>([]);
  const [weightLogs, setWeightLogs] = useState<WeightEntry[]>([]);
  const [customMl, setCustomMl] = useState("250");
  const [weightInput, setWeightInput] = useState(String(initialWeightKg));
  const [weightNote, setWeightNote] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchLogs = useCallback(async (date: string) => {
    const res = await fetch(`/api/trackers?date=${encodeURIComponent(date)}`);
    if (res.ok) {
      const data = await res.json();
      setWaterLogs(data.waterLogs || []);
      setWeightLogs(data.weightLogs || []);
    }
  }, []);

  useEffect(() => {
    fetchLogs(logDate);
  }, [logDate, fetchLogs]);

  const consumedMl = waterLogs.reduce((sum, item) => sum + item.amountMl, 0);
  const remainingMl = Math.max(0, targetMl - consumedMl);
  const percent = Math.min(100, Math.round((consumedMl / targetMl) * 100));

  async function addWater(amountMl: number) {
    setSaving(true);
    try {
      const res = await fetch("/api/trackers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "water", logDate, amountMl, targetMl }),
      });
      if (res.ok) await fetchLogs(logDate);
    } finally {
      setSaving(false);
    }
  }

  async function addWeight(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/trackers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "weight",
          logDate,
          weightKg: Number(weightInput),
          note: weightNote,
        }),
      });
      if (res.ok) {
        setWeightNote("");
        await fetchLogs(logDate);
      }
    } finally {
      setSaving(false);
    }
  }

  async function removeEntry(type: "water" | "weight", id: string) {
    await fetch(`/api/trackers?type=${type}&id=${id}`, { method: "DELETE" });
    await fetchLogs(logDate);
  }

  return (
    <div className="space-y-8">
      {/* Water Hydration Tracker */}
      <section className="rounded-3xl border border-sky-100 bg-white p-6 shadow-card sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-sky-700">
              <Droplets className="h-3.5 w-3.5" />
              Daily Hydration Tracker
            </span>
            <h1 className="mt-2 font-display text-2xl font-bold text-brand-ink">
              Water Intake Log
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-brand-rose" />
            <input
              type="date"
              value={logDate}
              onChange={(e) => setLogDate(e.target.value)}
              className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-brand-ink"
            />
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          {/* Circular Progress */}
          <div className="flex flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-sky-50 to-brand-blush/40 p-6">
            <div
              className="relative flex h-40 w-40 items-center justify-center rounded-full"
              style={{
                background: `conic-gradient(#0284c7 ${percent * 3.6}deg, #e0f2fe 0deg)`,
              }}
            >
              <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-white text-center shadow-sm">
                <span className="text-2xl font-extrabold text-brand-ink">
                  {percent}%
                </span>
                <span className="text-[11px] font-semibold text-brand-muted">
                  {consumedMl} ml today
                </span>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs">
              <span className="font-semibold text-brand-muted">Daily Goal:</span>
              <select
                value={targetMl}
                onChange={(e) => setTargetMl(Number(e.target.value))}
                className="rounded-lg border border-sky-200 bg-white px-2.5 py-1 font-bold text-sky-700"
              >
                <option value={1500}>1500 ml</option>
                <option value={2000}>2000 ml</option>
                <option value={2500}>2500 ml</option>
                <option value={3000}>3000 ml</option>
              </select>
            </div>
          </div>

          {/* Summary & Quick Add */}
          <div className="space-y-5">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl bg-sky-50/70 p-3.5">
                <p className="text-[11px] font-semibold text-brand-muted">Goal</p>
                <p className="mt-0.5 text-base font-extrabold text-sky-700">
                  {targetMl} ml
                </p>
              </div>
              <div className="rounded-2xl bg-brand-mint/70 p-3.5">
                <p className="text-[11px] font-semibold text-brand-muted">
                  Consumed
                </p>
                <p className="mt-0.5 text-base font-extrabold text-brand-sage">
                  {consumedMl} ml
                </p>
              </div>
              <div className="rounded-2xl bg-brand-blush/70 p-3.5">
                <p className="text-[11px] font-semibold text-brand-muted">
                  Remaining
                </p>
                <p className="mt-0.5 text-base font-extrabold text-brand-rose">
                  {remainingMl} ml
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {[200, 250, 500].map((ml) => (
                <button
                  key={ml}
                  type="button"
                  disabled={saving}
                  onClick={() => addWater(ml)}
                  className="inline-flex items-center gap-1 rounded-full wellness-cta-gradient px-4 py-2 text-xs font-bold text-white shadow-sm hover:opacity-95"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {ml} ml
                </button>
              ))}
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min={50}
                  max={2000}
                  value={customMl}
                  onChange={(e) => setCustomMl(e.target.value)}
                  className="w-20 rounded-xl border border-rose-200 px-2.5 py-1.5 text-xs font-bold"
                />
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => addWater(Number(customMl) || 250)}
                  className="rounded-xl border border-rose-200 bg-brand-blush px-3 py-1.5 text-xs font-bold text-brand-rose"
                >
                  Add ml
                </button>
              </div>
            </div>

            <div>
              <p className="text-xs font-bold text-brand-ink">
                Entries • {logDate}
              </p>
              {waterLogs.length === 0 ? (
                <p className="mt-2 text-xs text-brand-muted">
                  No water entries logged for {logDate} yet.
                </p>
              ) : (
                <div className="mt-2 flex flex-wrap gap-2">
                  {waterLogs.map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => removeEntry("water", entry.id)}
                      title="Click to remove entry"
                      className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-800 hover:bg-red-50 hover:text-red-700"
                    >
                      {entry.amountMl} ml
                      <Trash2 className="h-3 w-3" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Weight Progress Tracker */}
      <section
        id="weight"
        className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card sm:p-8"
      >
        <div className="rounded-2xl bg-gradient-to-r from-brand-rose to-[#FF9F65] p-5 text-white">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
            <Scale className="h-4 w-4" />
            Manual Weight Tracker
          </span>
          <h2 className="mt-1 font-display text-2xl font-bold">
            Track your weight milestones calmly over time
          </h2>
        </div>

        <form
          onSubmit={addWeight}
          className="mt-6 grid gap-3 sm:grid-cols-[1fr_1.5fr_auto]"
        >
          <input
            type="number"
            step="0.1"
            min={30}
            max={200}
            required
            value={weightInput}
            onChange={(e) => setWeightInput(e.target.value)}
            placeholder="Current weight (kg)"
            className="rounded-xl border border-rose-200 px-3.5 py-2.5 text-sm font-semibold outline-none focus:border-brand-rose"
          />
          <input
            type="text"
            value={weightNote}
            onChange={(e) => setWeightNote(e.target.value)}
            placeholder="Optional note (e.g. Morning empty stomach)"
            className="rounded-xl border border-rose-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-rose"
          />
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl wellness-cta-gradient px-5 py-2.5 text-sm font-bold text-white"
          >
            Log Weight
          </button>
        </form>

        <div className="mt-6 space-y-2.5">
          {weightLogs.length === 0 ? (
            <p className="text-xs text-brand-muted">
              Log your first body weight entry above to start tracking your
              progress.
            </p>
          ) : (
            weightLogs.map((w) => (
              <div
                key={w.id}
                className="flex items-center justify-between rounded-2xl border border-rose-100 bg-brand-cream/50 px-4 py-3 text-xs"
              >
                <div>
                  <span className="text-sm font-extrabold text-brand-ink">
                    {w.weightKg} kg
                  </span>
                  <span className="ml-2 font-semibold text-brand-rose">
                    • {w.logDate}
                  </span>
                  {w.note && (
                    <span className="ml-2 text-brand-muted">({w.note})</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => removeEntry("weight", w.id)}
                  aria-label="Delete weight entry"
                  className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
