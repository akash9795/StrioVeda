"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Menu,
  X,
  CalendarHeart,
  UserCircle2,
  LogIn,
  ShieldCheck,
  LayoutDashboard,
  LogOut,
  Droplets,
  Scale,
  CalendarDays,
  Sparkles,
  ReceiptText,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { cn } from "@/lib/utils";

interface NavUser {
  id: string;
  fullName: string | null;
  phone: string;
  role: "USER" | "ADMIN";
  heightCm?: number | null;
  weightKg?: number | null;
}

const PROGRAM_LINKS = [
  { label: "PCOS / PCOD Wellness", href: "/programs/pcos-pcod-wellness" },
  { label: "Weight Management", href: "/programs/weight-management" },
  { label: "Thyroid Wellness", href: "/programs/thyroid-wellness" },
  { label: "Postpartum Fitness", href: "/programs/postpartum-fitness" },
  { label: "Women's Strength Training", href: "/programs/womens-strength-training" },
  { label: "Yoga & Meditation", href: "/programs/yoga-and-meditation" },
  { label: "General Fitness", href: "/programs/general-fitness" },
  { label: "Nutrition & Diet Planning", href: "/programs/nutrition-and-diet-planning" },
];

const FITNESS_LINKS = [
  { label: "Yoga", href: "/fitness?category=Yoga" },
  { label: "Strength Training", href: "/fitness?category=Strength+Training" },
  { label: "Cardio", href: "/fitness?category=Cardio" },
  { label: "Dance Fitness", href: "/fitness?category=Dance+Fitness" },
  { label: "Meditation", href: "/fitness?category=Meditation" },
  { label: "Mobility & Flexibility", href: "/fitness?category=Mobility+%26+Flexibility" },
];

function getInitials(name: string | null, phone: string): string {
  if (name && name.trim().length > 0) {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return parts[0].slice(0, 2).toUpperCase();
  }
  return phone.slice(-2) || "SV";
}

function calcBmi(heightCm?: number | null, weightKg?: number | null): string {
  if (!heightCm || !weightKg || heightCm <= 0) return "—";
  const m = heightCm / 100;
  return (weightKg / (m * m)).toFixed(1);
}

export function Navbar({ user }: { user: NavUser | null }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
        cache: "no-store",
      });
    } finally {
      setProfileOpen(false);
      setMobileOpen(false);
      window.location.assign("/");
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-brand-cream/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:h-[76px] lg:px-8">
        <BrandLogo />

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          <div
            className="relative"
            onMouseEnter={() => setProductsOpen(true)}
            onMouseLeave={() => setProductsOpen(false)}
          >
            <button
              type="button"
              onClick={() => setProductsOpen((v) => !v)}
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-[14px] font-semibold transition hover:bg-brand-linen hover:text-brand-sage",
                pathname.startsWith("/programs") || pathname.startsWith("/fitness")
                  ? "text-brand-sage"
                  : "text-brand-ink"
              )}
            >
              Programs &amp; Classes
              <ChevronDown className="h-4 w-4" />
            </button>

            {productsOpen && (
              <div className="absolute left-0 top-full w-[560px] pt-2">
                <div className="grid grid-cols-2 gap-6 rounded-3xl border border-stone-200 bg-white p-6 shadow-wellness">
                  <div>
                    <p className="mb-3 text-[11px] font-bold uppercase tracking-widest text-brand-rose">
                      Wellness Programs
                    </p>
                    <ul className="space-y-1.5">
                      {PROGRAM_LINKS.map((item) => (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={() => setProductsOpen(false)}
                            className="block rounded-lg px-2 py-1 text-sm font-medium text-brand-ink transition hover:bg-brand-blush hover:text-brand-rose"
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                      <li className="pt-1">
                        <Link
                          href="/programs"
                          onClick={() => setProductsOpen(false)}
                          className="inline-block px-2 text-xs font-bold text-brand-sage hover:underline"
                        >
                          View all 8 programs →
                        </Link>
                      </li>
                    </ul>
                  </div>
                  <div>
                    <p className="mb-3 text-[11px] font-bold uppercase tracking-widest text-brand-lavender">
                      Live Fitness Classes
                    </p>
                    <ul className="space-y-1.5">
                      {FITNESS_LINKS.map((item) => (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={() => setProductsOpen(false)}
                            className="block rounded-lg px-2 py-1 text-sm font-medium text-brand-ink transition hover:bg-brand-lilac hover:text-brand-lavender"
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                      <li className="pt-1">
                        <Link
                          href="/fitness"
                          onClick={() => setProductsOpen(false)}
                          className="inline-block px-2 text-xs font-bold text-brand-lavender hover:underline"
                        >
                          Browse all classes →
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>

          {[
            { label: "Nutrition", href: "/nutrition" },
            { label: "Experts", href: "/experts" },
            { label: "Pricing", href: "/pricing" },
            { label: "About", href: "/about" },
            { label: "FAQ", href: "/faq" },
            { label: "Contact", href: "/contact" },
          ].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-full px-3.5 py-2 text-[14px] font-semibold transition hover:bg-brand-linen hover:text-brand-sage",
                pathname === link.href ? "text-brand-rose" : "text-brand-ink"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop CTAs */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <Link
            href="/consultations"
            className="inline-flex items-center gap-1.5 rounded-full bg-brand-sage px-4 py-2.5 text-xs font-bold tracking-wide text-brand-cream shadow-sm transition hover:bg-[#233f31]"
          >
            <CalendarHeart className="h-4 w-4" />
            Book Consultation
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                href="/dashboard"
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3.5 py-2 text-xs font-bold transition",
                  pathname.startsWith("/dashboard")
                    ? "border-brand-sage text-brand-sage"
                    : "text-brand-ink hover:border-brand-sage"
                )}
              >
                <LayoutDashboard className="h-3.5 w-3.5 text-brand-sage" />
                My Plans
              </Link>

              <div
                className="relative"
                onMouseEnter={() => setProfileOpen(true)}
                onMouseLeave={() => setProfileOpen(false)}
              >
                <button
                  type="button"
                  aria-label="Profile"
                  onClick={() => setProfileOpen((v) => !v)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-brand-rose/40 bg-brand-blush text-xs font-extrabold text-brand-rose transition hover:border-brand-rose"
                >
                  {getInitials(user.fullName, user.phone)}
                </button>

                {profileOpen && (
                  <div className="absolute right-0 top-full w-[320px] pt-2">
                    <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-wellness">
                      <div className="bg-gradient-to-br from-brand-blush to-brand-lilac/60 p-5">
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-brand-ink">
                              {user.fullName || "STRIOVEDA Member"}
                            </p>
                            <p className="text-xs text-brand-muted">
                              {user.phone}
                            </p>
                          </div>
                          <Link
                            href="/profile"
                            onClick={() => setProfileOpen(false)}
                            className="shrink-0 rounded-full bg-brand-sage px-3 py-1.5 text-[11px] font-bold text-white"
                          >
                            Edit Profile
                          </Link>
                        </div>

                        <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-white/95 p-2.5 text-center">
                          <div>
                            <p className="text-[10px] font-semibold text-brand-muted">
                              Weight
                            </p>
                            <p className="text-xs font-extrabold text-brand-ink">
                              {user.weightKg ? `${user.weightKg} kg` : "—"}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] font-semibold text-brand-muted">
                              Height
                            </p>
                            <p className="text-xs font-extrabold text-brand-ink">
                              {user.heightCm ? `${user.heightCm} cm` : "—"}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] font-semibold text-brand-muted">
                              BMI
                            </p>
                            <p className="text-xs font-extrabold text-brand-rose">
                              {calcBmi(user.heightCm, user.weightKg)}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 p-4 text-center">
                        {[
                          {
                            label: "Dashboard",
                            href: "/dashboard",
                            icon: LayoutDashboard,
                            tone: "bg-brand-mint text-brand-sage",
                          },
                          {
                            label: "Schedule",
                            href: "/dashboard/bookings",
                            icon: CalendarDays,
                            tone: "bg-brand-lilac text-brand-lavender",
                          },
                          {
                            label: "Programs",
                            href: "/dashboard/programs",
                            icon: Sparkles,
                            tone: "bg-brand-blush text-brand-rose",
                          },
                          {
                            label: "Water Log",
                            href: "/dashboard/trackers",
                            icon: Droplets,
                            tone: "bg-sky-50 text-sky-700",
                          },
                          {
                            label: "Weight Log",
                            href: "/dashboard/trackers#weight",
                            icon: Scale,
                            tone: "bg-brand-linen text-brand-ink",
                          },
                          {
                            label: "Orders",
                            href: "/dashboard/orders",
                            icon: ReceiptText,
                            tone: "bg-rose-50 text-brand-rose",
                          },
                        ].map((tile) => {
                          const Icon = tile.icon;
                          return (
                            <Link
                              key={tile.href}
                              href={tile.href}
                              onClick={() => setProfileOpen(false)}
                              className="flex flex-col items-center rounded-2xl p-2 transition hover:bg-brand-cream"
                            >
                              <span
                                className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${tile.tone}`}
                              >
                                <Icon className="h-4 w-4" />
                              </span>
                              <span className="mt-1 text-[11px] font-semibold text-brand-ink">
                                {tile.label}
                              </span>
                            </Link>
                          );
                        })}
                      </div>

                      <div className="flex items-center justify-between border-t border-stone-100 px-4 py-3 text-xs">
                        {user.role === "ADMIN" ? (
                          <Link
                            href="/admin"
                            onClick={() => setProfileOpen(false)}
                            className="inline-flex items-center gap-1 font-bold text-brand-lavender hover:underline"
                          >
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Admin Panel
                          </Link>
                        ) : (
                          <Link
                            href="/profile"
                            onClick={() => setProfileOpen(false)}
                            className="font-semibold text-brand-muted hover:text-brand-ink"
                          >
                            Account Settings
                          </Link>
                        )}
                        <button
                          type="button"
                          disabled={loggingOut}
                          onClick={handleLogout}
                          className="inline-flex items-center gap-1 font-bold text-brand-rose hover:underline disabled:opacity-60"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          {loggingOut ? "Logging out..." : "Logout"}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-bold text-brand-ink transition hover:border-brand-sage hover:text-brand-sage"
            >
              <LogIn className="h-3.5 w-3.5 text-brand-rose" />
              Sign In
            </Link>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          className="inline-flex items-center justify-center rounded-full border border-stone-300 bg-white p-2 text-brand-ink lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="border-t border-stone-200 bg-white px-4 pb-6 pt-4 lg:hidden">
          <div className="space-y-1">
            {[
              { label: "Wellness Programs", href: "/programs" },
              { label: "Fitness Classes", href: "/fitness" },
              { label: "Nutrition & Diet Plans", href: "/nutrition" },
              { label: "Expert Consultation", href: "/consultations" },
              { label: "Our Experts", href: "/experts" },
              { label: "Pricing & Plans", href: "/pricing" },
              { label: "About STRIOVEDA", href: "/about" },
              { label: "FAQ", href: "/faq" },
              { label: "Contact Us", href: "/contact" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="block rounded-xl px-3 py-2.5 text-sm font-medium text-brand-ink hover:bg-brand-cream hover:text-brand-sage"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="mt-4 flex flex-col gap-2 border-t border-stone-200 pt-4">
            <Link
              href="/consultations"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-sage px-4 py-2.5 text-sm font-bold text-white"
            >
              <CalendarHeart className="h-4 w-4" />
              Book Consultation
            </Link>
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-stone-300 bg-brand-cream px-4 py-2.5 text-sm font-semibold text-brand-ink"
                >
                  <UserCircle2 className="h-4 w-4 text-brand-sage" />
                  My Dashboard
                </Link>
                <Link
                  href="/dashboard/trackers"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-semibold text-sky-800"
                >
                  <Droplets className="h-4 w-4" />
                  Water &amp; Weight Trackers
                </Link>
                {user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-brand-lavender/40 bg-brand-lilac px-4 py-2.5 text-sm font-semibold text-brand-lavender"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Admin Panel
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    handleLogout();
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-stone-200 px-4 py-2 text-sm font-medium text-brand-muted"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-stone-300 px-4 py-2.5 text-sm font-semibold text-brand-ink"
              >
                <LogIn className="h-4 w-4 text-brand-rose" />
                Sign In with Mobile OTP
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
