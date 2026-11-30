import Link from "next/link";
import { redirect } from "next/navigation";
import { Sparkles, Salad } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DashboardProgramsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const enrollments = await prisma.programEnrollment.findMany({
    where: { userId: user.id },
    include: { program: true, nutritionPlan: true },
    orderBy: { createdAt: "desc" },
  });

  const wellnessPrograms = enrollments.filter((e) => e.programId !== null);
  const dietPlans = enrollments.filter((e) => e.nutritionPlanId !== null);

  return (
    <div className="space-y-8">
      {/* Enrolled Wellness Programs */}
      <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-brand-ink">
              My Enrolled Programs
            </h1>
            <p className="text-xs text-brand-muted">
              Track active wellness programs and progress milestones.
            </p>
          </div>
          <Link
            href="/programs"
            className="rounded-full wellness-cta-gradient px-4 py-2 text-xs font-bold text-white"
          >
            Browse Programs
          </Link>
        </div>

        {wellnessPrograms.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-rose-200 p-6 text-center text-sm text-brand-muted">
            You have not enrolled in any wellness programs yet.{" "}
            <Link href="/programs" className="font-bold text-brand-rose underline">
              Explore 8 specialized programs →
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {wellnessPrograms.map((enr) => (
              <div
                key={enr.id}
                className="rounded-2xl border border-rose-100 bg-brand-cream/40 p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-blush px-2.5 py-0.5 text-[11px] font-bold text-brand-rose">
                    <Sparkles className="h-3 w-3" />
                    {enr.category}
                  </span>
                  <span className="rounded-full bg-brand-mint px-2.5 py-0.5 text-[11px] font-bold text-brand-sage">
                    {enr.status}
                  </span>
                </div>
                <h2 className="mt-3 text-base font-bold text-brand-ink">
                  {enr.title}
                </h2>
                <p className="mt-1 text-xs text-brand-muted">
                  Valid: {enr.startsAt.toLocaleDateString("en-IN")} –{" "}
                  {enr.endsAt.toLocaleDateString("en-IN")}
                </p>
                <div className="mt-3">
                  <div className="flex justify-between text-[11px] font-semibold text-brand-muted">
                    <span>Program Progress</span>
                    <span>{enr.progressPercent}%</span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-rose-100">
                    <div
                      className="h-full rounded-full wellness-cta-gradient"
                      style={{ width: `${enr.progressPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Diet Plans */}
      <div className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-card sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-brand-ink">
              My Diet &amp; Nutrition Plans
            </h2>
            <p className="text-xs text-brand-muted">
              Your personalized dietitian meal blueprints.
            </p>
          </div>
          <Link
            href="/nutrition"
            className="rounded-full bg-brand-sage px-4 py-2 text-xs font-bold text-white"
          >
            Explore Nutrition Plans
          </Link>
        </div>

        {dietPlans.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-emerald-200 p-6 text-center text-sm text-brand-muted">
            No active diet plan enrollments yet.{" "}
            <Link
              href="/nutrition"
              className="font-bold text-brand-sage underline"
            >
              View nutrition plans →
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {dietPlans.map((enr) => (
              <div
                key={enr.id}
                className="rounded-2xl border border-emerald-100 bg-brand-mint/30 p-5"
              >
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-brand-sage">
                  <Salad className="h-3 w-3" />
                  {enr.category}
                </span>
                <h3 className="mt-3 text-base font-bold text-brand-ink">
                  {enr.title}
                </h3>
                <p className="mt-1 text-xs text-brand-muted">
                  Status: {enr.status} • Ends{" "}
                  {enr.endsAt.toLocaleDateString("en-IN")}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
