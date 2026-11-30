"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Save } from "lucide-react";

const GOAL_OPTIONS = [
  "Weight Management",
  "PCOS/PCOD Wellness",
  "Thyroid Wellness",
  "Postpartum Fitness",
  "Yoga & Meditation",
  "Strength Training",
  "Nutrition & Diet Planning",
];

interface ProfileFormProps {
  initialUser: {
    phone: string;
    fullName: string | null;
    email: string | null;
    age: number | null;
    gender: string | null;
    heightCm?: number | null;
    weightKg?: number | null;
    unitPreference?: string | null;
    healthGoals: string[];
  };
}

function cmToFeetInches(cm: number): string {
  const totalInches = Math.round(cm / 2.54);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return `${feet}'${inches}"`;
}

export function ProfileForm({ initialUser }: ProfileFormProps) {
  const router = useRouter();
  const [fullName, setFullName] = useState(initialUser.fullName || "");
  const [email, setEmail] = useState(initialUser.email || "");
  const [age, setAge] = useState(initialUser.age ? String(initialUser.age) : "28");
  const [gender, setGender] = useState<"Female" | "Non-binary" | "Prefer not to say">(
    (initialUser.gender as "Female" | "Non-binary" | "Prefer not to say") || "Female"
  );
  const [heightCm, setHeightCm] = useState<number>(initialUser.heightCm || 162);
  const [weightKg, setWeightKg] = useState<number>(initialUser.weightKg || 60);
  const [unitPreference, setUnitPreference] = useState<"METRIC" | "IMPERIAL">(
    initialUser.unitPreference === "IMPERIAL" ? "IMPERIAL" : "METRIC"
  );
  const [healthGoals, setHealthGoals] = useState<string[]>(
    initialUser.healthGoals || []
  );
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState("");

  const bmi = (weightKg / Math.pow(heightCm / 100, 2)).toFixed(1);
  const weightLbs = Math.round(weightKg * 2.20462);

  function toggleGoal(goal: string) {
    setHealthGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setStatus("saving");
    setMessage("");
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          age: Number(age),
          gender,
          heightCm,
          weightKg,
          unitPreference,
          healthGoals,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Unable to update profile.");
        return;
      }
      setStatus("saved");
      setMessage("Your wellness profile and body metrics have been updated.");
      router.refresh();
    } catch {
      setStatus("error");
      setMessage("Network error while saving profile.");
    }
  }

  return (
    <form
      onSubmit={handleSave}
      className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-brand-ink">
            Personal Information &amp; Wellness Metrics
          </h2>
          <p className="mt-1 text-xs text-brand-muted">
            Verified Mobile:{" "}
            <strong className="text-brand-ink">{initialUser.phone}</strong>
          </p>
        </div>

        <div className="inline-flex rounded-full border border-rose-200 bg-brand-blush p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => setUnitPreference("METRIC")}
            className={`rounded-full px-3 py-1 transition ${
              unitPreference === "METRIC"
                ? "bg-white text-brand-rose shadow-sm"
                : "text-brand-muted"
            }`}
          >
            Metric (cm / kg)
          </button>
          <button
            type="button"
            onClick={() => setUnitPreference("IMPERIAL")}
            className={`rounded-full px-3 py-1 transition ${
              unitPreference === "IMPERIAL"
                ? "bg-white text-brand-rose shadow-sm"
                : "text-brand-muted"
            }`}
          >
            Imperial (ft / lbs)
          </button>
        </div>
      </div>

      {/* Live Body Metric Cards */}
      <div className="mt-5 grid grid-cols-3 gap-3 rounded-2xl border border-rose-100 bg-brand-blush/50 p-4 text-center">
        <div>
          <p className="text-[11px] font-semibold text-brand-muted">Height</p>
          <p className="mt-0.5 text-base font-extrabold text-brand-ink">
            {unitPreference === "METRIC"
              ? `${heightCm} cm`
              : cmToFeetInches(heightCm)}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-semibold text-brand-muted">Weight</p>
          <p className="mt-0.5 text-base font-extrabold text-brand-ink">
            {unitPreference === "METRIC" ? `${weightKg} kg` : `${weightLbs} lbs`}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-semibold text-brand-muted">
            Calculated BMI
          </p>
          <p className="mt-0.5 text-base font-extrabold text-brand-rose">
            {bmi}
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-bold text-brand-ink">
            Full Name
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-xl border border-rose-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-rose"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold text-brand-ink">
            Email Address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-rose-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-rose"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold text-brand-ink">
            Age
          </label>
          <input
            type="number"
            min={13}
            max={100}
            required
            value={age}
            onChange={(e) => setAge(e.target.value)}
            className="w-full rounded-xl border border-rose-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-rose"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold text-brand-ink">
            Gender
          </label>
          <select
            value={gender}
            onChange={(e) =>
              setGender(
                e.target.value as "Female" | "Non-binary" | "Prefer not to say"
              )
            }
            className="w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-brand-rose"
          >
            <option value="Female">Female</option>
            <option value="Non-binary">Non-binary</option>
            <option value="Prefer not to say">Prefer not to say</option>
          </select>
        </div>
      </div>

      {/* Height & Weight Dual-Unit Sliders */}
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-rose-100 bg-brand-cream/40 p-4">
          <div className="flex items-center justify-between text-xs font-bold text-brand-ink">
            <span>Height</span>
            <span className="text-brand-rose">
              {heightCm} cm ({cmToFeetInches(heightCm)})
            </span>
          </div>
          <input
            type="range"
            min={135}
            max={200}
            value={heightCm}
            onChange={(e) => setHeightCm(Number(e.target.value))}
            className="mt-3 w-full accent-[#E85D75]"
          />
        </div>

        <div className="rounded-2xl border border-rose-100 bg-brand-cream/40 p-4">
          <div className="flex items-center justify-between text-xs font-bold text-brand-ink">
            <span>Current Weight</span>
            <span className="text-brand-rose">
              {weightKg} kg ({weightLbs} lbs)
            </span>
          </div>
          <input
            type="range"
            min={35}
            max={150}
            step={0.5}
            value={weightKg}
            onChange={(e) => setWeightKg(Number(e.target.value))}
            className="mt-3 w-full accent-[#E85D75]"
          />
        </div>
      </div>

      <div className="mt-5">
        <p className="mb-2 text-xs font-bold text-brand-ink">
          Wellness Focus Areas
        </p>
        <div className="flex flex-wrap gap-2">
          {GOAL_OPTIONS.map((goal) => (
            <button
              key={goal}
              type="button"
              onClick={() => toggleGoal(goal)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                healthGoals.includes(goal)
                  ? "bg-brand-rose text-white"
                  : "border border-rose-200 bg-brand-cream text-brand-muted"
              }`}
            >
              {goal}
            </button>
          ))}
        </div>
      </div>

      {message && (
        <p
          className={`mt-4 flex items-center gap-1.5 text-xs font-semibold ${
            status === "saved" ? "text-brand-sage" : "text-red-600"
          }`}
        >
          {status === "saved" && <CheckCircle2 className="h-4 w-4" />}
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "saving"}
        className="mt-6 inline-flex items-center gap-2 rounded-2xl wellness-cta-gradient px-6 py-3 text-sm font-bold text-white"
      >
        <Save className="h-4 w-4" />
        {status === "saving" ? "Saving..." : "Update Profile"}
      </button>
    </form>
  );
}
