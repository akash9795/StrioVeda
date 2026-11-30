import Link from "next/link";
import { ArrowUpRight, Mail, Phone, MapPin, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";

export function Footer() {
  return (
    <footer className="mt-20 bg-[#1D2B24] text-brand-cream">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr_1fr]">
          {/* Brand Summary */}
          <div>
            <BrandLogo size="lg" variant="light" />
            <p className="mt-4 max-w-md text-sm leading-7 text-stone-300">
              STRIOVEDA is a calm, clinical-grade women&apos;s wellness
              sanctuary—uniting certified Indian nutritionists, live women-first
              fitness sessions, hormonal care programs, and mindful daily
              habits.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold text-brand-cream transition hover:bg-white/15"
              >
                Our Story
                <ArrowUpRight className="h-3.5 w-3.5 text-rose-300" />
              </Link>
              <Link
                href="/consultations"
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/30 bg-emerald-950/50 px-4 py-2 text-xs font-semibold text-emerald-100 transition hover:bg-emerald-900/60"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
                Certified Women&apos;s Care
              </Link>
            </div>
          </div>

          {/* Programs & Offerings */}
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-rose-300">
              Programs &amp; Offerings
            </h3>
            <ul className="mt-4 grid grid-cols-1 gap-2.5 text-sm text-stone-300">
              <li>
                <Link href="/programs/pcos-pcod-wellness" className="hover:text-white">
                  PCOS / PCOD Wellness
                </Link>
              </li>
              <li>
                <Link href="/programs/weight-management" className="hover:text-white">
                  Weight Management
                </Link>
              </li>
              <li>
                <Link href="/programs/thyroid-wellness" className="hover:text-white">
                  Thyroid Wellness
                </Link>
              </li>
              <li>
                <Link href="/programs/postpartum-fitness" className="hover:text-white">
                  Postpartum Fitness
                </Link>
              </li>
              <li>
                <Link href="/fitness" className="hover:text-white">
                  Live Fitness Classes
                </Link>
              </li>
              <li>
                <Link href="/nutrition" className="hover:text-white">
                  Nutrition &amp; Diet Plans
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-white">
                  Pricing &amp; Memberships
                </Link>
              </li>
            </ul>
          </div>

          {/* Support & Legal */}
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-violet-300">
              Support &amp; Policies
            </h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {[
                { label: "About", href: "/about" },
                { label: "Experts", href: "/experts" },
                { label: "Consultations", href: "/consultations" },
                { label: "FAQ", href: "/faq" },
                { label: "Contact", href: "/contact" },
                { label: "Privacy Policy", href: "/privacy-policy" },
                { label: "Terms & Conditions", href: "/terms-and-conditions" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-stone-200 transition hover:border-rose-300/60 hover:text-white"
                >
                  {item.label}
                  <ArrowUpRight className="h-3 w-3 text-rose-300" />
                </Link>
              ))}
            </div>

            <div className="mt-6 space-y-2 text-xs text-stone-300">
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-rose-300" />
                care@strioveda.com
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-rose-300" />
                +91 98765 43210 (Mon–Sat, 8 AM – 8 PM IST)
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-rose-300" />
                Indiranagar, Bengaluru, Karnataka, India
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-center text-xs text-stone-400 sm:flex-row sm:text-left">
          <p>
            Thoughtfully crafted for women&apos;s hormonal harmony, strength, and
            everyday nourishment.
          </p>
          <p>© {new Date().getFullYear()} STRIOVEDA Wellness Pvt. Ltd. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
