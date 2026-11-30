import Link from "next/link";

export function BrandLogo({
  size = "md",
  variant = "dark",
}: {
  size?: "sm" | "md" | "lg";
  variant?: "dark" | "light";
}) {
  const textSize =
    size === "lg" ? "text-3xl" : size === "sm" ? "text-xl" : "text-2xl";

  const isLight = variant === "light";

  return (
    <Link
      href="/"
      className="group inline-flex items-center gap-2.5 focus:outline-none"
      aria-label="STRIOVEDA Home"
    >
      <span
        className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-transform duration-300 group-hover:scale-105 ${
          isLight
            ? "border-emerald-200/30 bg-white/10 text-emerald-100"
            : "border-brand-sage/20 bg-brand-sage text-brand-cream"
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-4.5 w-4.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 21c-4.5-3.2-7-7-7-10.5A7 7 0 0 1 12 4a7 7 0 0 1 7 6.5C19 14 16.5 17.8 12 21Z" />
          <path d="M12 8.5v7" />
          <path d="M9 11.5c1.5 0 3 1.2 3 3" />
          <path d="M15 11.5c-1.5 0-3 1.2-3 3" />
        </svg>
      </span>
      <span
        className={`${textSize} font-display font-bold tracking-tight ${
          isLight ? "text-brand-cream" : "text-brand-ink"
        }`}
      >
        STRIO
        <span className={isLight ? "text-rose-300" : "text-brand-rose"}>
          VEDA
        </span>
      </span>
    </Link>
  );
}
