"use client";

import { useState } from "react";
import { Mail, Phone, MapPin, Clock, CheckCircle2, Send } from "lucide-react";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setFeedback("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error || "Please check your form details.");
        return;
      }
      setStatus("success");
      setFeedback(data.message);
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
    } catch {
      setStatus("error");
      setFeedback("Network error. Please try again.");
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-[32px] border border-rose-100 bg-gradient-to-br from-brand-blush via-white to-brand-lilac p-8 sm:p-12">
        <span className="inline-block rounded-full bg-white px-4 py-1 text-xs font-bold uppercase tracking-wider text-brand-rose shadow-sm">
          Contact STRIOVEDA
        </span>
        <h1 className="mt-3 font-display text-4xl font-bold text-brand-ink sm:text-5xl">
          We&apos;re here to help you{" "}
          <span className="wellness-gradient-text">get started</span>
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-brand-muted">
          Have a question about choosing a program, scheduling classes, or
          managing your membership? Send us a message and our care team will
          respond within 24 hours.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="space-y-4">
          {[
            {
              icon: Mail,
              title: "Email Support",
              detail: "care@strioveda.com",
              sub: "Replies within 24 business hours",
            },
            {
              icon: Phone,
              title: "Member Care Desk",
              detail: "+91 98765 43210",
              sub: "Monday – Saturday",
            },
            {
              icon: Clock,
              title: "Support Hours",
              detail: "8:00 AM – 8:00 PM IST",
              sub: "Live class assistance available",
            },
            {
              icon: MapPin,
              title: "STRIOVEDA Wellness Studio",
              detail: "100 Feet Road, Indiranagar, Bengaluru 560038",
              sub: "India",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-4 rounded-3xl border border-rose-100 bg-white p-5 shadow-card"
              >
                <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-blush text-brand-rose">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-muted">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-brand-ink">
                    {item.detail}
                  </p>
                  <p className="text-xs text-brand-muted">{item.sub}</p>
                </div>
              </div>
            );
          })}
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-rose-100 bg-white p-6 shadow-wellness sm:p-8"
        >
          <h2 className="font-display text-2xl font-bold text-brand-ink">
            Send Us a Message
          </h2>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-brand-ink">
                Full Name
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your full name"
                className="w-full rounded-xl border border-rose-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-rose"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-brand-ink">
                Mobile Number
              </label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full rounded-xl border border-rose-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-rose"
              />
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-brand-ink">
                Email Address
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-rose-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-rose"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-brand-ink">
                Subject
              </label>
              <input
                type="text"
                required
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="Program guidance / Billing / Schedule"
                className="w-full rounded-xl border border-rose-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-rose"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-bold text-brand-ink">
              Message
            </label>
            <textarea
              rows={4}
              required
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Tell us how we can support your wellness goals..."
              className="w-full rounded-xl border border-rose-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand-rose"
            />
          </div>

          {feedback && (
            <div
              className={`mt-4 flex items-center gap-2 rounded-xl px-4 py-3 text-xs font-semibold ${
                status === "success"
                  ? "bg-brand-mint text-brand-sage"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {status === "success" && <CheckCircle2 className="h-4 w-4 shrink-0" />}
              {feedback}
            </div>
          )}

          <button
            type="submit"
            disabled={status === "loading"}
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-2xl wellness-cta-gradient px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {status === "loading" ? "Sending..." : "Submit Inquiry"}
          </button>
        </form>
      </div>
    </div>
  );
}
