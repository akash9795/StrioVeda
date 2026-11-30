"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarCheck,
  Sparkles,
  ReceiptText,
  UserCircle2,
  Droplets,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Overview & Notifications", href: "/dashboard", icon: LayoutDashboard },
  { label: "Programs & Diet Plans", href: "/dashboard/programs", icon: Sparkles },
  { label: "Schedule & Bookings", href: "/dashboard/bookings", icon: CalendarCheck },
  { label: "Water & Weight Trackers", href: "/dashboard/trackers", icon: Droplets },
  { label: "Orders, Payments & Plans", href: "/dashboard/orders", icon: ReceiptText },
  { label: "My Profile", href: "/profile", icon: UserCircle2 },
];

export function DashboardSidebar({
  userName,
  phone,
  isAdmin,
}: {
  userName: string;
  phone: string;
  isAdmin: boolean;
}) {
  const pathname = usePathname();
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
      window.location.assign("/");
    }
  }

  return (
    <aside className="rounded-3xl border border-rose-100 bg-white p-5 shadow-card lg:sticky lg:top-24">
      <div className="border-b border-rose-50 pb-4">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-rose">
          Member Portal
        </p>
        <p className="mt-1 truncate text-base font-bold text-brand-ink">
          {userName}
        </p>
        <p className="text-xs text-brand-muted">{phone}</p>
      </div>

      <nav className="mt-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-xs font-semibold transition",
                active
                  ? "bg-brand-blush text-brand-rose"
                  : "text-brand-muted hover:bg-brand-cream hover:text-brand-ink"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}

        {isAdmin && (
          <Link
            href="/admin"
            className="flex items-center gap-2.5 rounded-2xl bg-brand-lilac px-3.5 py-2.5 text-xs font-bold text-brand-lavender transition hover:bg-brand-lavender hover:text-white"
          >
            <ShieldCheck className="h-4 w-4 shrink-0" />
            Admin Control Panel
          </Link>
        )}
      </nav>

      <button
        type="button"
        disabled={loggingOut}
        onClick={handleLogout}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-100 px-3.5 py-2.5 text-xs font-semibold text-brand-muted transition hover:border-brand-rose hover:text-brand-rose disabled:opacity-60"
      >
        <LogOut className="h-4 w-4" />
        {loggingOut ? "Logging out..." : "Logout"}
      </button>
    </aside>
  );
}
