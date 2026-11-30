"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { Accordion, type FaqEntry } from "@/components/ui/Accordion";

export function FaqAndNewsletter({ faqs }: { faqs: FaqEntry[] }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setFeedback("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error || "Unable to subscribe.");
        return;
      }
      setStatus("success");
      setFeedback(data.message);
      setEmail("");
    } catch {
      setStatus("error");
      setFeedback("Network error. Please try again.");
    }
  }

  return (
    <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
      {/* FAQs */}
      <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
        <div>
          <span className="inline-block rounded-full bg-brand-blush px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-brand-rose">
            FAQ
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold text-brand-ink">
            Questions women usually ask before getting started
          </h2>
          <p className="mt-3 text-sm leading-7 text-brand-muted">
            Everything you need to know about our OTP sign-in, personalized
            Indian nutrition plans, live batch schedules, and Razorpay checkout.
          </p>
          <Link
            href="/faq"
            className="mt-5 inline-flex items-center gap-1 rounded-full border border-rose-200 bg-white px-4 py-2 text-xs font-bold text-brand-rose hover:bg-brand-blush"
          >
            View All FAQs
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <Accordion items={faqs.slice(0, 5)} />
      </div>

      {/* Newsletter Subscription */}
      <div className="mt-16 rounded-[32px] bg-brand-sage p-8 text-brand-cream shadow-wellness sm:p-12">
        <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-bold text-emerald-100">
              <Mail className="h-3.5 w-3.5 text-rose-300" />
              Weekly Wellness Journal
            </span>
            <h2 className="mt-3 font-display text-2xl font-semibold text-white sm:text-3xl">
              Gentle recipes, hormonal care guides &amp; class updates
            </h2>
            <p className="mt-2 text-sm text-stone-200">
              Curated once a week by STRIOVEDA nutritionists and fitness coaches.
              No spam, ever.
            </p>
          </div>

          <form onSubmit={handleSubscribe} className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Email address for newsletter"
                className="flex-1 rounded-full border border-white/20 bg-white px-5 py-3.5 text-sm text-brand-ink outline-none transition focus:border-rose-300"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-brand-rose px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#8f4456] disabled:opacity-60"
              >
                {status === "loading" ? "Subscribing..." : "Subscribe"}
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
            {feedback && (
              <p
                className={`flex items-center gap-1.5 text-xs font-medium ${
                  status === "success" ? "text-emerald-200" : "text-rose-200"
                }`}
              >
                {status === "success" && <CheckCircle2 className="h-4 w-4" />}
                {feedback}
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
