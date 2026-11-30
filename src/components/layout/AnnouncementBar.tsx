"use client";

import { useState } from "react";
import Link from "next/link";
import { Leaf, X, ArrowUpRight } from "lucide-react";

interface AnnouncementBarProps {
  title?: string;
  ctaText?: string | null;
  ctaLink?: string | null;
}

export function AnnouncementBar({
  title = "New Member Offer: Use code STRIO10 at checkout for 10% off any wellness program or membership",
  ctaText = "Explore Plans",
  ctaLink = "/pricing",
}: AnnouncementBarProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="relative bg-brand-sage text-brand-cream">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-3 px-10 py-2.5 text-center text-xs font-medium tracking-wide sm:text-[13px]">
        <Leaf className="hidden h-3.5 w-3.5 shrink-0 text-emerald-200 sm:inline" />
        <p className="line-clamp-1">{title}</p>
        {ctaText && ctaLink && (
          <Link
            href={ctaLink}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/25 bg-white/10 px-3 py-0.5 text-xs font-semibold text-white transition hover:bg-white/20"
          >
            {ctaText}
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        )}
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss announcement"
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-white/75 transition hover:bg-white/15 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
