import { Sparkles, Users, Clock3, ShieldCheck, ClipboardCheck, CalendarHeart, LineChart, Award } from "lucide-react";

export function WhyChooseAndHowItWorks() {
  const pillars = [
    {
      icon: Users,
      title: "100% Women-Focused Coaching",
      desc: "Every nutritionist and trainer specializes in female physiology, cycle phases, hormonal care, and postnatal recovery.",
      tone: "bg-brand-blush text-brand-rose",
    },
    {
      icon: Clock3,
      title: "Consistent With Real Schedules",
      desc: "Live classes from 6:30 AM to 9:15 PM with easy slot flexibility so work or family never derails your progress.",
      tone: "bg-brand-lilac text-brand-lavender",
    },
    {
      icon: ShieldCheck,
      title: "Sustainable, Safe Methodology",
      desc: "Zero starvation plans or extreme workouts. We build steady strength, balanced meals, and lifelong habits.",
      tone: "bg-brand-mint text-brand-sage",
    },
  ];

  const steps = [
    {
      step: "01",
      icon: ClipboardCheck,
      title: "Choose Your Wellness Goal",
      desc: "Select a specialized program, live fitness class batch, or personalized nutrition plan tailored to your focus area.",
    },
    {
      step: "02",
      icon: CalendarHeart,
      title: "Connect With Your Expert",
      desc: "Have a 1-on-1 discovery or onboarding session with your certified nutritionist or fitness trainer.",
    },
    {
      step: "03",
      icon: Sparkles,
      title: "Follow Your Guided Routine",
      desc: "Join live online classes at your preferred time slot and follow home-kitchen-friendly weekly meal charts.",
    },
    {
      step: "04",
      icon: LineChart,
      title: "Track Milestones & Thrive",
      desc: "Manage enrollments, hydration & weight logs, and upcoming sessions seamlessly in your STRIOVEDA dashboard.",
    },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-mint px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-sage">
          <Award className="h-3.5 w-3.5" />
          Why Choose STRIOVEDA
        </span>
        <h2 className="mt-2 font-display text-3xl font-semibold text-brand-ink sm:text-4xl">
          Care that feels practical, grounded, and{" "}
          <span className="italic text-brand-rose">easy to sustain</span>
        </h2>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {pillars.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-3xl border border-stone-200 bg-white p-7 shadow-card transition hover:-translate-y-1 hover:shadow-wellness"
            >
              <div
                className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${item.tone}`}
              >
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-brand-ink">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-brand-muted">
                {item.desc}
              </p>
            </div>
          );
        })}
      </div>

      {/* How It Works — Soft Lavender Mist Band */}
      <div className="mt-14 rounded-[32px] border border-stone-200 bg-brand-lilac/65 p-8 shadow-card sm:p-10">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="inline-block rounded-full bg-white px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-lavender">
              How It Works
            </span>
            <h2 className="mt-2 font-display text-2xl font-semibold text-brand-ink sm:text-3xl">
              A calmer 4-step path to feeling your best
            </h2>
          </div>
          <p className="text-xs font-medium text-brand-muted sm:text-sm">
            From your first OTP sign-in to weekly guided check-ins
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-2xl border border-stone-200/80 bg-white p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-blush text-brand-rose">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="font-display text-sm font-bold text-brand-lavender">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-bold text-brand-ink">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-6 text-brand-muted">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
