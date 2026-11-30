"use client";

import { useCallback, useEffect, useState } from "react";
import {
  LayoutGrid,
  Sparkles,
  Dumbbell,
  Salad,
  Users,
  ReceiptText,
  Tag,
  FileText,
  Upload,
  Plus,
  Trash2,
} from "lucide-react";
import { formatInr } from "@/lib/utils";

type AdminTab =
  | "overview"
  | "programs"
  | "fitness"
  | "nutrition"
  | "pricing"
  | "users"
  | "orders"
  | "coupons"
  | "content";

interface OverviewData {
  stats: {
    usersCount: number;
    programsCount: number;
    classesCount: number;
    paidOrdersCount: number;
    totalRevenueInr: number;
    activeBookingsCount: number;
  };
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    itemTitle: string;
    totalInr: number;
    status: string;
    user: { fullName: string | null; phone: string };
  }>;
  inquiries: Array<{
    id: string;
    name: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
  }>;
}

export function AdminConsoleClient() {
  const [tab, setTab] = useState<AdminTab>("overview");
  const [statusMsg, setStatusMsg] = useState("");

  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [programs, setPrograms] = useState<Array<Record<string, unknown>>>([]);
  const [classes, setClasses] = useState<Array<Record<string, unknown>>>([]);
  const [classBookings, setClassBookings] = useState<Array<Record<string, unknown>>>([]);
  const [nutritionPlans, setNutritionPlans] = useState<Array<Record<string, unknown>>>([]);
  const [experts, setExperts] = useState<Array<Record<string, unknown>>>([]);
  const [pricingPlans, setPricingPlans] = useState<Array<Record<string, unknown>>>([]);
  const [users, setUsers] = useState<Array<Record<string, unknown>>>([]);
  const [orders, setOrders] = useState<Array<Record<string, unknown>>>([]);
  const [coupons, setCoupons] = useState<Array<Record<string, unknown>>>([]);
  const [content, setContent] = useState<{
    banners: Array<Record<string, unknown>>;
    testimonials: Array<Record<string, unknown>>;
    faqs: Array<Record<string, unknown>>;
  }>({ banners: [], testimonials: [], faqs: [] });

  // Quick Add States
  const [newProgram, setNewProgram] = useState({
    title: "",
    category: "Hormonal Care",
    tagline: "",
    description: "",
    durationLabel: "8 Weeks",
    durationWeeks: "8",
    priceInr: "4999",
    imageUrl: "/images/hero-wellness.jpg",
  });
  const [newClass, setNewClass] = useState({
    title: "",
    category: "Yoga",
    description: "",
    durationMinutes: "45",
    scheduleDays: "Mon – Fri",
    capacity: "25",
    priceInr: "1299",
    expertId: "",
  });
  const [newNutrition, setNewNutrition] = useState({
    title: "",
    focusArea: "Balanced Nutrition",
    description: "",
    durationWeeks: "4",
    priceInr: "2499",
  });
  const [newCoupon, setNewCoupon] = useState({
    code: "",
    description: "",
    discountType: "PERCENTAGE",
    discountValue: "15",
    minOrderInr: "999",
  });
  const [newFaq, setNewFaq] = useState({
    question: "",
    answer: "",
    category: "General",
  });
  const [newBanner, setNewBanner] = useState({
    title: "",
    ctaText: "Explore Plans",
    ctaLink: "/pricing",
    placement: "ANNOUNCEMENT_BAR",
  });

  const loadTab = useCallback(async (targetTab: AdminTab) => {
    try {
      if (targetTab === "overview") {
        const res = await fetch("/api/admin/overview");
        if (res.ok) setOverview(await res.json());
      } else if (targetTab === "programs") {
        const res = await fetch("/api/admin/programs");
        if (res.ok) setPrograms((await res.json()).programs || []);
      } else if (targetTab === "fitness") {
        const [cRes, eRes] = await Promise.all([
          fetch("/api/admin/fitness-classes"),
          fetch("/api/admin/experts"),
        ]);
        if (cRes.ok) {
          const d = await cRes.json();
          setClasses(d.classes || []);
          setClassBookings(d.bookings || []);
        }
        if (eRes.ok) {
          const exps = (await eRes.json()).experts || [];
          setExperts(exps);
          if (exps[0]?.id) {
            setNewClass((prev) =>
              prev.expertId ? prev : { ...prev, expertId: String(exps[0].id) }
            );
          }
        }
      } else if (targetTab === "nutrition") {
        const [nRes, eRes] = await Promise.all([
          fetch("/api/admin/nutrition-plans"),
          fetch("/api/admin/experts"),
        ]);
        if (nRes.ok) setNutritionPlans((await nRes.json()).plans || []);
        if (eRes.ok) setExperts((await eRes.json()).experts || []);
      } else if (targetTab === "pricing") {
        const res = await fetch("/api/admin/pricing-plans");
        if (res.ok) setPricingPlans((await res.json()).plans || []);
      } else if (targetTab === "users") {
        const res = await fetch("/api/admin/users");
        if (res.ok) setUsers((await res.json()).users || []);
      } else if (targetTab === "orders") {
        const res = await fetch("/api/admin/orders");
        if (res.ok) setOrders((await res.json()).orders || []);
      } else if (targetTab === "coupons") {
        const res = await fetch("/api/admin/coupons");
        if (res.ok) setCoupons((await res.json()).coupons || []);
      } else if (targetTab === "content") {
        const res = await fetch("/api/admin/content");
        if (res.ok) setContent(await res.json());
      }
    } catch {
      setStatusMsg("Unable to load admin section.");
    }
  }, []);

  useEffect(() => {
    loadTab(tab);
  }, [tab, loadTab]);

  async function handleImageUpload(file: File) {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.url) {
      setNewProgram((prev) => ({ ...prev, imageUrl: data.url }));
      setStatusMsg(`Image uploaded (${data.provider}): ${data.url}`);
    } else {
      setStatusMsg(data.error || "Image upload failed");
    }
  }

  const TABS: Array<{ id: AdminTab; label: string; icon: typeof LayoutGrid }> = [
    { id: "overview", label: "Overview", icon: LayoutGrid },
    { id: "programs", label: "Programs", icon: Sparkles },
    { id: "fitness", label: "Fitness Classes", icon: Dumbbell },
    { id: "nutrition", label: "Nutrition & Experts", icon: Salad },
    { id: "pricing", label: "Pricing Plans", icon: Tag },
    { id: "users", label: "Users", icon: Users },
    { id: "orders", label: "Orders & Refunds", icon: ReceiptText },
    { id: "coupons", label: "Coupons", icon: Tag },
    { id: "content", label: "CMS & Content", icon: FileText },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-violet-200 bg-gradient-to-r from-brand-lilac via-white to-brand-blush p-6 shadow-card sm:p-8">
        <span className="rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-lavender">
          Role-Protected Admin Console
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-brand-ink">
          STRIOVEDA Operations &amp; Content Management
        </h1>
        <p className="mt-1 text-sm text-brand-muted">
          Manage programs, classes, pricing plans, coupons, users, orders, and
          website banners dynamically.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setStatusMsg("");
                setTab(t.id);
              }}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                tab === t.id
                  ? "bg-brand-ink text-white shadow-sm"
                  : "border border-rose-200 bg-white text-brand-ink hover:border-brand-rose"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {statusMsg && (
        <div className="rounded-2xl border border-emerald-200 bg-brand-mint px-4 py-3 text-xs font-semibold text-brand-sage">
          {statusMsg}
        </div>
      )}

      {/* OVERVIEW */}
      {tab === "overview" && overview && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { label: "Total Users", value: overview.stats.usersCount },
              { label: "Programs", value: overview.stats.programsCount },
              { label: "Fitness Classes", value: overview.stats.classesCount },
              { label: "Paid Orders", value: overview.stats.paidOrdersCount },
              {
                label: "Total Revenue",
                value: formatInr(overview.stats.totalRevenueInr),
              },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-2xl border border-rose-100 bg-white p-5 shadow-card"
              >
                <p className="text-xs font-semibold text-brand-muted">
                  {s.label}
                </p>
                <p className="mt-2 text-2xl font-extrabold text-brand-ink">
                  {s.value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card">
              <h2 className="text-base font-bold text-brand-ink">
                Recent Orders
              </h2>
              <div className="mt-4 space-y-2.5 text-xs">
                {overview.recentOrders.map((o) => (
                  <div
                    key={o.id}
                    className="flex items-center justify-between rounded-xl bg-brand-cream/60 px-3.5 py-2.5"
                  >
                    <div>
                      <p className="font-bold text-brand-ink">
                        {o.orderNumber} • {o.itemTitle}
                      </p>
                      <p className="text-brand-muted">
                        {o.user.fullName || o.user.phone}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-brand-ink">
                        {formatInr(o.totalInr)}
                      </p>
                      <p className="text-[11px] font-bold text-brand-rose">
                        {o.status}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card">
              <h2 className="text-base font-bold text-brand-ink">
                Contact Inquiries
              </h2>
              <div className="mt-4 space-y-2.5 text-xs">
                {overview.inquiries.length === 0 ? (
                  <p className="text-brand-muted">No inquiries yet.</p>
                ) : (
                  overview.inquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="rounded-xl border border-rose-50 bg-brand-cream/50 p-3"
                    >
                      <p className="font-bold text-brand-ink">
                        {inq.subject} — {inq.name}
                      </p>
                      <p className="text-brand-muted">
                        {inq.email} • {inq.phone}
                      </p>
                      <p className="mt-1 text-brand-ink">{inq.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PROGRAMS */}
      {tab === "programs" && (
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await fetch("/api/admin/programs", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  ...newProgram,
                  benefits: ["Guided weekly coaching", "Custom nutrition plan"],
                  inclusions: ["Live classes", "Weekly check-ins"],
                  suitableFor: ["Women seeking holistic results"],
                }),
              });
              if (res.ok) {
                setStatusMsg("Program created successfully.");
                setNewProgram({
                  ...newProgram,
                  title: "",
                  tagline: "",
                  description: "",
                });
                loadTab("programs");
              }
            }}
            className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card space-y-3"
          >
            <h2 className="text-base font-bold text-brand-ink">
              Add Wellness Program
            </h2>
            <input
              type="text"
              required
              placeholder="Program Title"
              value={newProgram.title}
              onChange={(e) =>
                setNewProgram({ ...newProgram, title: e.target.value })
              }
              className="w-full rounded-xl border border-rose-200 px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Category"
                value={newProgram.category}
                onChange={(e) =>
                  setNewProgram({ ...newProgram, category: e.target.value })
                }
                className="rounded-xl border border-rose-200 px-3 py-2 text-xs"
              />
              <input
                type="number"
                placeholder="Price INR"
                value={newProgram.priceInr}
                onChange={(e) =>
                  setNewProgram({ ...newProgram, priceInr: e.target.value })
                }
                className="rounded-xl border border-rose-200 px-3 py-2 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Duration Label (e.g. 8 Weeks)"
                value={newProgram.durationLabel}
                onChange={(e) =>
                  setNewProgram({
                    ...newProgram,
                    durationLabel: e.target.value,
                  })
                }
                className="rounded-xl border border-rose-200 px-3 py-2 text-xs"
              />
              <input
                type="number"
                placeholder="Duration Weeks"
                value={newProgram.durationWeeks}
                onChange={(e) =>
                  setNewProgram({
                    ...newProgram,
                    durationWeeks: e.target.value,
                  })
                }
                className="rounded-xl border border-rose-200 px-3 py-2 text-xs"
              />
            </div>
            <input
              type="text"
              placeholder="Tagline"
              value={newProgram.tagline}
              onChange={(e) =>
                setNewProgram({ ...newProgram, tagline: e.target.value })
              }
              className="w-full rounded-xl border border-rose-200 px-3 py-2 text-xs"
            />
            <textarea
              rows={3}
              placeholder="Full description"
              value={newProgram.description}
              onChange={(e) =>
                setNewProgram({ ...newProgram, description: e.target.value })
              }
              className="w-full rounded-xl border border-rose-200 px-3 py-2 text-xs"
            />
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-rose-200 px-3 py-2 text-xs text-brand-muted">
              <Upload className="h-4 w-4 text-brand-rose" />
              <span>Upload Program Image (Cloud/Local)</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImageUpload(file);
                }}
              />
            </label>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1 rounded-xl wellness-cta-gradient py-2.5 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" />
              Create Program
            </button>
          </form>

          <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card">
            <h2 className="text-base font-bold text-brand-ink">
              Existing Programs ({programs.length})
            </h2>
            <div className="mt-4 space-y-3">
              {programs.map((p) => (
                <div
                  key={String(p.id)}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-100 p-3.5 text-xs"
                >
                  <div>
                    <p className="font-bold text-brand-ink">
                      {String(p.title)}
                    </p>
                    <p className="text-brand-muted">
                      {String(p.durationLabel)} • {formatInr(Number(p.priceInr))}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch("/api/admin/programs", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            id: p.id,
                            isPublished: !p.isPublished,
                          }),
                        });
                        loadTab("programs");
                      }}
                      className={`rounded-full px-3 py-1 font-bold ${
                        p.isPublished
                          ? "bg-brand-mint text-brand-sage"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {p.isPublished ? "Published" : "Draft"}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/programs?id=${p.id}`, {
                          method: "DELETE",
                        });
                        loadTab("programs");
                      }}
                      aria-label="Delete program"
                      className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* FITNESS CLASSES */}
      {tab === "fitness" && (
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await fetch("/api/admin/fitness-classes", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  ...newClass,
                  benefits: ["Live form guidance", "Flexible slots"],
                }),
              });
              if (res.ok) {
                setStatusMsg("Fitness class added.");
                setNewClass({ ...newClass, title: "", description: "" });
                loadTab("fitness");
              }
            }}
            className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card space-y-3"
          >
            <h2 className="text-base font-bold text-brand-ink">
              Add Fitness Class
            </h2>
            <input
              type="text"
              required
              placeholder="Class Title"
              value={newClass.title}
              onChange={(e) =>
                setNewClass({ ...newClass, title: e.target.value })
              }
              className="w-full rounded-xl border border-rose-200 px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newClass.category}
                onChange={(e) =>
                  setNewClass({ ...newClass, category: e.target.value })
                }
                className="rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs"
              >
                <option value="Yoga">Yoga</option>
                <option value="Strength Training">Strength Training</option>
                <option value="Cardio">Cardio</option>
                <option value="Dance Fitness">Dance Fitness</option>
                <option value="Meditation">Meditation</option>
                <option value="Mobility & Flexibility">
                  Mobility &amp; Flexibility
                </option>
              </select>
              <select
                value={newClass.expertId}
                onChange={(e) =>
                  setNewClass({ ...newClass, expertId: e.target.value })
                }
                className="rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs"
              >
                {experts.map((exp) => (
                  <option key={String(exp.id)} value={String(exp.id)}>
                    {String(exp.name)}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                placeholder="Price INR"
                value={newClass.priceInr}
                onChange={(e) =>
                  setNewClass({ ...newClass, priceInr: e.target.value })
                }
                className="rounded-xl border border-rose-200 px-3 py-2 text-xs"
              />
              <input
                type="number"
                placeholder="Capacity"
                value={newClass.capacity}
                onChange={(e) =>
                  setNewClass({ ...newClass, capacity: e.target.value })
                }
                className="rounded-xl border border-rose-200 px-3 py-2 text-xs"
              />
              <input
                type="text"
                placeholder="Days"
                value={newClass.scheduleDays}
                onChange={(e) =>
                  setNewClass({ ...newClass, scheduleDays: e.target.value })
                }
                className="rounded-xl border border-rose-200 px-3 py-2 text-xs"
              />
            </div>
            <textarea
              rows={3}
              placeholder="Class description"
              value={newClass.description}
              onChange={(e) =>
                setNewClass({ ...newClass, description: e.target.value })
              }
              className="w-full rounded-xl border border-rose-200 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1 rounded-xl wellness-cta-gradient py-2.5 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" />
              Create Class
            </button>
          </form>

          <div className="space-y-4">
            <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card">
              <h2 className="text-base font-bold text-brand-ink">
                Live Classes ({classes.length})
              </h2>
              <div className="mt-3 space-y-2.5 text-xs">
                {classes.map((c) => (
                  <div
                    key={String(c.id)}
                    className="flex items-center justify-between rounded-xl border border-rose-100 p-3"
                  >
                    <div>
                      <p className="font-bold text-brand-ink">
                        {String(c.title)}
                      </p>
                      <p className="text-brand-muted">
                        {String(c.category)} • {String(c.enrolledCount)}/
                        {String(c.capacity)} seats •{" "}
                        {formatInr(Number(c.priceInr))}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch("/api/admin/fitness-classes", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            id: c.id,
                            isPublished: !c.isPublished,
                          }),
                        });
                        loadTab("fitness");
                      }}
                      className="rounded-full bg-brand-blush px-3 py-1 font-bold text-brand-rose"
                    >
                      {c.isPublished ? "Live" : "Hidden"}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card">
              <h2 className="text-base font-bold text-brand-ink">
                Class Bookings ({classBookings.length})
              </h2>
              <div className="mt-3 space-y-2 text-xs">
                {classBookings.length === 0 ? (
                  <p className="text-brand-muted">No class bookings yet.</p>
                ) : (
                  classBookings.map((b) => {
                    const userObj = b.user as {
                      fullName?: string;
                      phone?: string;
                    };
                    const clsObj = b.fitnessClass as { title?: string };
                    return (
                      <div
                        key={String(b.id)}
                        className="flex justify-between rounded-xl bg-brand-cream/50 px-3 py-2"
                      >
                        <span>
                          <strong>{clsObj?.title}</strong> —{" "}
                          {userObj?.fullName || userObj?.phone}
                        </span>
                        <span className="font-bold text-brand-sage">
                          {String(b.scheduledDate)} ({String(b.status)})
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* NUTRITION & EXPERTS */}
      {tab === "nutrition" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card space-y-4">
            <h2 className="text-base font-bold text-brand-ink">
              Nutrition &amp; Diet Plans ({nutritionPlans.length})
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await fetch("/api/admin/nutrition-plans", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    ...newNutrition,
                    highlights: [
                      "Customized weekly meal chart",
                      "1-on-1 nutritionist review",
                    ],
                  }),
                });
                if (res.ok) {
                  setStatusMsg("Nutrition plan added.");
                  setNewNutrition({
                    ...newNutrition,
                    title: "",
                    description: "",
                  });
                  loadTab("nutrition");
                }
              }}
              className="space-y-2 rounded-2xl bg-brand-cream/50 p-4"
            >
              <input
                type="text"
                required
                placeholder="Diet Plan Title"
                value={newNutrition.title}
                onChange={(e) =>
                  setNewNutrition({ ...newNutrition, title: e.target.value })
                }
                className="w-full rounded-xl border border-rose-200 px-3 py-2 text-xs"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  placeholder="Focus Area"
                  value={newNutrition.focusArea}
                  onChange={(e) =>
                    setNewNutrition({
                      ...newNutrition,
                      focusArea: e.target.value,
                    })
                  }
                  className="rounded-xl border border-rose-200 px-3 py-2 text-xs"
                />
                <input
                  type="number"
                  placeholder="Weeks"
                  value={newNutrition.durationWeeks}
                  onChange={(e) =>
                    setNewNutrition({
                      ...newNutrition,
                      durationWeeks: e.target.value,
                    })
                  }
                  className="rounded-xl border border-rose-200 px-3 py-2 text-xs"
                />
                <input
                  type="number"
                  placeholder="Price INR"
                  value={newNutrition.priceInr}
                  onChange={(e) =>
                    setNewNutrition({
                      ...newNutrition,
                      priceInr: e.target.value,
                    })
                  }
                  className="rounded-xl border border-rose-200 px-3 py-2 text-xs"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-brand-sage px-4 py-2 text-xs font-bold text-white"
              >
                Add Diet Package
              </button>
            </form>

            <div className="space-y-2 text-xs">
              {nutritionPlans.map((np) => (
                <div
                  key={String(np.id)}
                  className="flex items-center justify-between rounded-xl border border-emerald-100 p-3"
                >
                  <div>
                    <p className="font-bold text-brand-ink">
                      {String(np.title)}
                    </p>
                    <p className="text-brand-muted">
                      {String(np.focusArea)} • {formatInr(Number(np.priceInr))}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/admin/nutrition-plans?id=${np.id}`, {
                        method: "DELETE",
                      });
                      loadTab("nutrition");
                    }}
                    className="text-red-500 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card">
            <h2 className="text-base font-bold text-brand-ink">
              Nutritionists, Trainers &amp; Coaches ({experts.length})
            </h2>
            <div className="mt-4 space-y-2.5 text-xs">
              {experts.map((exp) => (
                <div
                  key={String(exp.id)}
                  className="flex items-center justify-between rounded-xl border border-rose-100 p-3"
                >
                  <div>
                    <p className="font-bold text-brand-ink">
                      {String(exp.name)}
                    </p>
                    <p className="text-brand-muted">
                      {String(exp.roleType)} •{" "}
                      {formatInr(Number(exp.consultationFeeInr))}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch("/api/admin/experts", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          id: exp.id,
                          isActive: !exp.isActive,
                        }),
                      });
                      loadTab("nutrition");
                    }}
                    className="rounded-full bg-brand-blush px-3 py-1 font-bold text-brand-rose"
                  >
                    {exp.isActive ? "Active" : "Paused"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PRICING PLANS */}
      {tab === "pricing" && (
        <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card">
          <h2 className="text-base font-bold text-brand-ink">
            Dynamic Subscription Pricing (Reflected Live on /pricing)
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {pricingPlans.map((plan) => (
              <div
                key={String(plan.id)}
                className="rounded-2xl border border-rose-100 bg-brand-cream/40 p-4 text-xs"
              >
                <p className="font-bold text-brand-rose">
                  {String(plan.billingCycle)}
                </p>
                <p className="mt-1 text-sm font-bold text-brand-ink">
                  {String(plan.name)}
                </p>
                <p className="mt-2 text-lg font-extrabold text-brand-ink">
                  {formatInr(Number(plan.priceInr))}
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      const nextPrice = window.prompt(
                        `Enter new INR price for ${plan.name}:`,
                        String(plan.priceInr)
                      );
                      if (!nextPrice || Number.isNaN(Number(nextPrice))) return;
                      await fetch("/api/admin/pricing-plans", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          id: plan.id,
                          priceInr: Number(nextPrice),
                        }),
                      });
                      setStatusMsg("Pricing updated.");
                      loadTab("pricing");
                    }}
                    className="rounded-lg bg-brand-ink px-3 py-1.5 font-bold text-white"
                  >
                    Edit Price
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch("/api/admin/pricing-plans", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          id: plan.id,
                          isPublished: !plan.isPublished,
                        }),
                      });
                      loadTab("pricing");
                    }}
                    className="rounded-lg border border-rose-200 bg-white px-3 py-1.5 font-bold text-brand-rose"
                  >
                    {plan.isPublished ? "Published" : "Hidden"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* USERS */}
      {tab === "users" && (
        <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card">
          <h2 className="text-base font-bold text-brand-ink">
            Registered Members ({users.length})
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-xs">
              <thead>
                <tr className="border-b border-rose-100 text-brand-muted">
                  <th className="py-2.5">Name / Phone</th>
                  <th className="py-2.5">Email</th>
                  <th className="py-2.5">Role</th>
                  <th className="py-2.5">Activity</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rose-50">
                {users.map((u) => {
                  const counts = u._count as {
                    enrollments: number;
                    orders: number;
                    classBookings: number;
                  };
                  return (
                    <tr key={String(u.id)}>
                      <td className="py-3">
                        <p className="font-bold text-brand-ink">
                          {String(u.fullName || "Incomplete Profile")}
                        </p>
                        <p className="text-brand-muted">{String(u.phone)}</p>
                      </td>
                      <td className="py-3 text-brand-muted">
                        {String(u.email || "—")}
                      </td>
                      <td className="py-3 font-bold text-brand-lavender">
                        {String(u.role)}
                      </td>
                      <td className="py-3 text-brand-muted">
                        {counts.enrollments} programs • {counts.classBookings}{" "}
                        classes • {counts.orders} orders
                      </td>
                      <td className="py-3">
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch("/api/admin/users", {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                id: u.id,
                                status:
                                  u.status === "ACTIVE"
                                    ? "SUSPENDED"
                                    : "ACTIVE",
                              }),
                            });
                            loadTab("users");
                          }}
                          className={`rounded-full px-3 py-1 font-bold ${
                            u.status === "ACTIVE"
                              ? "bg-brand-mint text-brand-sage"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {String(u.status)}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ORDERS & REFUNDS */}
      {tab === "orders" && (
        <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card">
          <h2 className="text-base font-bold text-brand-ink">
            Orders, Payments &amp; Refund Tracking ({orders.length})
          </h2>
          <div className="mt-4 space-y-3 text-xs">
            {orders.length === 0 ? (
              <p className="text-brand-muted">No orders recorded yet.</p>
            ) : (
              orders.map((o) => {
                const u = o.user as { fullName?: string; phone?: string };
                return (
                  <div
                    key={String(o.id)}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-100 p-4"
                  >
                    <div>
                      <p className="font-bold text-brand-ink">
                        {String(o.orderNumber)} — {String(o.itemTitle)}
                      </p>
                      <p className="text-brand-muted">
                        Member: {u?.fullName || u?.phone} •{" "}
                        {formatInr(Number(o.totalInr))}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-brand-blush px-3 py-1 font-bold text-brand-rose">
                        {String(o.status)}
                      </span>
                      {o.status === "PAID" && (
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch("/api/admin/orders", {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                orderId: o.id,
                                refundStatus: "REFUNDED",
                              }),
                            });
                            setStatusMsg("Order marked as refunded.");
                            loadTab("orders");
                          }}
                          className="rounded-lg border border-violet-200 bg-brand-lilac px-3 py-1 font-bold text-brand-lavender"
                        >
                          Mark Refunded
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* COUPONS */}
      {tab === "coupons" && (
        <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await fetch("/api/admin/coupons", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newCoupon),
              });
              if (res.ok) {
                setStatusMsg("Coupon created.");
                setNewCoupon({ ...newCoupon, code: "", description: "" });
                loadTab("coupons");
              }
            }}
            className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card space-y-3"
          >
            <h2 className="text-base font-bold text-brand-ink">
              Create Coupon Code
            </h2>
            <input
              type="text"
              required
              placeholder="CODE (e.g. WELLNESS15)"
              value={newCoupon.code}
              onChange={(e) =>
                setNewCoupon({
                  ...newCoupon,
                  code: e.target.value.toUpperCase(),
                })
              }
              className="w-full rounded-xl border border-rose-200 px-3 py-2 text-xs uppercase"
            />
            <input
              type="text"
              placeholder="Description"
              value={newCoupon.description}
              onChange={(e) =>
                setNewCoupon({ ...newCoupon, description: e.target.value })
              }
              className="w-full rounded-xl border border-rose-200 px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newCoupon.discountType}
                onChange={(e) =>
                  setNewCoupon({ ...newCoupon, discountType: e.target.value })
                }
                className="rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs"
              >
                <option value="PERCENTAGE">Percentage (%)</option>
                <option value="FLAT">Flat (₹)</option>
              </select>
              <input
                type="number"
                placeholder="Value"
                value={newCoupon.discountValue}
                onChange={(e) =>
                  setNewCoupon({ ...newCoupon, discountValue: e.target.value })
                }
                className="rounded-xl border border-rose-200 px-3 py-2 text-xs"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl wellness-cta-gradient py-2.5 text-xs font-bold text-white"
            >
              Create Coupon
            </button>
          </form>

          <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card">
            <h2 className="text-base font-bold text-brand-ink">
              Active &amp; Past Coupons ({coupons.length})
            </h2>
            <div className="mt-4 space-y-2.5 text-xs">
              {coupons.map((c) => (
                <div
                  key={String(c.id)}
                  className="flex items-center justify-between rounded-xl border border-rose-100 p-3"
                >
                  <div>
                    <p className="font-mono text-sm font-bold text-brand-ink">
                      {String(c.code)}
                    </p>
                    <p className="text-brand-muted">
                      {String(c.description)} • Used {String(c.usedCount)} times
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch("/api/admin/coupons", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          id: c.id,
                          isActive: !c.isActive,
                        }),
                      });
                      loadTab("coupons");
                    }}
                    className={`rounded-full px-3 py-1 font-bold ${
                      c.isActive
                        ? "bg-brand-mint text-brand-sage"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {c.isActive ? "Active" : "Disabled"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CMS CONTENT */}
      {tab === "content" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card space-y-4">
            <h2 className="text-base font-bold text-brand-ink">
              Banners &amp; Promotional Offers
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await fetch("/api/admin/content", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ entity: "banner", ...newBanner }),
                });
                if (res.ok) {
                  setStatusMsg("Banner published.");
                  setNewBanner({ ...newBanner, title: "" });
                  loadTab("content");
                }
              }}
              className="space-y-2 rounded-2xl bg-brand-cream/50 p-4"
            >
              <input
                type="text"
                required
                placeholder="Announcement / Banner Text"
                value={newBanner.title}
                onChange={(e) =>
                  setNewBanner({ ...newBanner, title: e.target.value })
                }
                className="w-full rounded-xl border border-rose-200 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="rounded-xl wellness-cta-gradient px-4 py-2 text-xs font-bold text-white"
              >
                Add Promotional Banner
              </button>
            </form>

            <div className="space-y-2 text-xs">
              {content.banners.map((b) => (
                <div
                  key={String(b.id)}
                  className="flex items-center justify-between gap-2 rounded-xl border border-rose-100 p-3"
                >
                  <span className="font-medium text-brand-ink">
                    {String(b.title)}
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(
                        `/api/admin/content?entity=banner&id=${b.id}`,
                        { method: "DELETE" }
                      );
                      loadTab("content");
                    }}
                    className="text-red-500 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card space-y-4">
            <h2 className="text-base font-bold text-brand-ink">
              FAQs &amp; Testimonials
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await fetch("/api/admin/content", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ entity: "faq", ...newFaq }),
                });
                if (res.ok) {
                  setStatusMsg("FAQ added.");
                  setNewFaq({ question: "", answer: "", category: "General" });
                  loadTab("content");
                }
              }}
              className="space-y-2 rounded-2xl bg-brand-cream/50 p-4"
            >
              <input
                type="text"
                required
                placeholder="FAQ Question"
                value={newFaq.question}
                onChange={(e) =>
                  setNewFaq({ ...newFaq, question: e.target.value })
                }
                className="w-full rounded-xl border border-rose-200 px-3 py-2 text-xs"
              />
              <textarea
                rows={2}
                required
                placeholder="FAQ Answer"
                value={newFaq.answer}
                onChange={(e) =>
                  setNewFaq({ ...newFaq, answer: e.target.value })
                }
                className="w-full rounded-xl border border-rose-200 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="rounded-xl bg-brand-ink px-4 py-2 text-xs font-bold text-white"
              >
                Add FAQ
              </button>
            </form>

            <div className="space-y-2 text-xs">
              {content.faqs.map((f) => (
                <div
                  key={String(f.id)}
                  className="flex items-center justify-between gap-2 rounded-xl border border-rose-100 p-3"
                >
                  <span className="font-semibold text-brand-ink">
                    {String(f.question)}
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/admin/content?entity=faq&id=${f.id}`, {
                        method: "DELETE",
                      });
                      loadTab("content");
                    }}
                    className="text-red-500 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
