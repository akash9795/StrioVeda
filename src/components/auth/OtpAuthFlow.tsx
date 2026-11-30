"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Smartphone,
  KeyRound,
  UserPlus,
  RefreshCw,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

type AuthStep = "PHONE" | "OTP" | "PROFILE";

const GOAL_OPTIONS = [
  "Weight Management",
  "PCOS/PCOD Wellness",
  "Thyroid Wellness",
  "Postpartum Fitness",
  "Yoga & Meditation",
  "Strength Training",
  "Nutrition & Diet Planning",
];

export function OtpAuthFlow({
  mode = "login",
  initialStep = "PHONE",
}: {
  mode?: "login" | "register" | "verify";
  initialStep?: AuthStep;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "/dashboard";
  const initialPhone = searchParams.get("phone") || "";

  const [step, setStep] = useState<AuthStep>(
    initialStep === "OTP" && initialPhone ? "OTP" : "PHONE"
  );
  const [phone, setPhone] = useState(initialPhone);
  const [otp, setOtp] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [devPreview, setDevPreview] = useState<string | null>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState<"Female" | "Non-binary" | "Prefer not to say">("Female");
  const [healthGoals, setHealthGoals] = useState<string[]>([
    "PCOS/PCOD Wellness",
  ]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  async function requestOtp(targetPhone: string) {
    setLoading(true);
    setError("");
    setInfo("");
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: targetPhone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send OTP.");
        return;
      }
      setPhone(data.phone);
      setCooldown(data.resendCooldownSeconds || 30);
      setDevPreview(data.devOtpPreview || null);
      setInfo(`A 6-digit verification OTP has been sent to ${data.phone}.`);
      setStep("OTP");
    } catch {
      setError("Network error while sending OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSendOtpSubmit(e: React.FormEvent) {
    e.preventDefault();
    await requestOtp(phone);
  }

  async function handleVerifyOtpSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setInfo("");
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, otp }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "OTP verification failed.");
        return;
      }

      if (data.requiresProfileCompletion) {
        setStep("PROFILE");
        setInfo("Mobile verified! Please complete your STRIOVEDA wellness profile.");
        return;
      }

      router.push(data.user?.role === "ADMIN" && nextUrl === "/dashboard" ? "/admin" : nextUrl);
      router.refresh();
    } catch {
      setError("Network error during OTP verification.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCompleteRegistration(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/complete-registration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          age: Number(age),
          gender,
          healthGoals,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to complete registration.");
        return;
      }
      router.push(nextUrl);
      router.refresh();
    } catch {
      setError("Network error while creating your account.");
    } finally {
      setLoading(false);
    }
  }

  function toggleGoal(goal: string) {
    setHealthGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-14 sm:px-6">
      <div className="rounded-[32px] border border-rose-100 bg-white p-7 shadow-wellness sm:p-10">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-blush px-3.5 py-1 text-xs font-bold text-brand-rose">
          <ShieldCheck className="h-3.5 w-3.5" />
          Passwordless Mobile OTP Authentication
        </div>

        <h1 className="mt-4 font-display text-3xl font-bold text-brand-ink">
          {step === "PROFILE"
            ? "Complete your profile"
            : step === "OTP"
            ? "Verify your OTP"
            : mode === "register"
            ? "Create your STRIOVEDA account"
            : "Welcome back to STRIOVEDA"}
        </h1>
        <p className="mt-2 text-sm text-brand-muted">
          {step === "PROFILE"
            ? "Tell us a little about yourself so we can tailor your dashboard."
            : step === "OTP"
            ? "Enter the 6-digit code sent to your mobile number (valid for 5 minutes)."
            : "Enter your 10-digit mobile number to receive a secure one-time passcode."}
        </p>

        {error && (
          <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        {info && (
          <div className="mt-5 rounded-2xl border border-emerald-200 bg-brand-mint px-4 py-3 text-xs font-medium text-brand-sage">
            {info}
          </div>
        )}

        {devPreview && step === "OTP" && (
          <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
            <strong>Local Dev OTP Mode:</strong> Use verification code{" "}
            <code className="rounded bg-amber-100 px-1.5 py-0.5 font-bold">
              {devPreview}
            </code>{" "}
            until an SMS gateway (<code>SMS_PROVIDER</code>) is connected.
          </div>
        )}

        {step === "PHONE" && (
          <form onSubmit={handleSendOtpSubmit} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="mobile-number"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-ink"
              >
                <Smartphone className="h-4 w-4 text-brand-rose" />
                Mobile Number
              </label>
              <input
                id="mobile-number"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full rounded-2xl border border-rose-200 bg-brand-cream/40 px-4 py-3.5 text-base font-medium text-brand-ink outline-none transition focus:border-brand-rose"
              />
              <p className="mt-1.5 text-xs text-brand-muted">
                Enter 10 digits for India (+91) or include your country code.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl wellness-cta-gradient px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60"
            >
              {loading ? "Sending OTP..." : "Send Verification OTP"}
              <ArrowRight className="h-4 w-4" />
            </button>

            <div className="border-t border-rose-50 pt-4 text-center text-xs text-brand-muted">
              {mode === "register" ? (
                <>
                  Already registered?{" "}
                  <Link href="/login" className="font-bold text-brand-rose underline">
                    Login with OTP
                  </Link>
                </>
              ) : (
                <>
                  New to STRIOVEDA?{" "}
                  <Link href="/register" className="font-bold text-brand-rose underline">
                    Register with Mobile OTP
                  </Link>
                </>
              )}
            </div>
          </form>
        )}

        {step === "OTP" && (
          <form onSubmit={handleVerifyOtpSubmit} className="mt-6 space-y-5">
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="otp-input"
                  className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-ink"
                >
                  <KeyRound className="h-4 w-4 text-brand-rose" />
                  6-Digit OTP
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setStep("PHONE");
                    setOtp("");
                    setError("");
                  }}
                  className="text-xs font-semibold text-brand-rose hover:underline"
                >
                  Change Number
                </button>
              </div>
              <input
                id="otp-input"
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit OTP"
                className="w-full rounded-2xl border border-rose-200 bg-brand-cream/40 px-4 py-3.5 text-center text-xl font-bold tracking-[0.4em] text-brand-ink outline-none focus:border-brand-rose"
              />
            </div>

            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl wellness-cta-gradient px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60"
            >
              {loading ? "Verifying..." : "Verify & Continue"}
              <ArrowRight className="h-4 w-4" />
            </button>

            <div className="flex items-center justify-between text-xs text-brand-muted">
              <span>Sent to {phone}</span>
              <button
                type="button"
                disabled={cooldown > 0 || loading}
                onClick={() => requestOtp(phone)}
                className="inline-flex items-center gap-1 font-bold text-brand-rose disabled:text-slate-400"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend OTP"}
              </button>
            </div>
          </form>
        )}

        {step === "PROFILE" && (
          <form onSubmit={handleCompleteRegistration} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold text-brand-ink">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="E.g., Ananya Verma"
                className="w-full rounded-xl border border-rose-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-rose"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-brand-ink">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-rose-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-rose"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-brand-ink">
                  Age
                </label>
                <input
                  type="number"
                  min={13}
                  max={100}
                  required
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="28"
                  className="w-full rounded-xl border border-rose-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-rose"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-brand-ink">
                  Gender
                </label>
                <select
                  value={gender}
                  onChange={(e) =>
                    setGender(
                      e.target.value as
                        | "Female"
                        | "Non-binary"
                        | "Prefer not to say"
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

            <div>
              <p className="mb-2 text-xs font-bold text-brand-ink">
                Wellness Focus (Optional)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {GOAL_OPTIONS.map((goal) => (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => toggleGoal(goal)}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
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

            <button
              type="submit"
              disabled={loading}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-2xl wellness-cta-gradient px-6 py-3.5 text-sm font-bold text-white shadow-sm"
            >
              <UserPlus className="h-4 w-4" />
              {loading ? "Creating Account..." : "Create Account & Go to Dashboard"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
