import Link from "next/link";
import { MessageCircle } from "lucide-react";

export function WhatsAppSupportFab() {
  return (
    <Link
      href="/contact"
      aria-label="Contact STRIOVEDA Wellness Support"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-brand-sage px-4 py-3 text-xs font-semibold text-white shadow-lg transition hover:scale-105 hover:bg-emerald-700"
    >
      <MessageCircle className="h-4 w-4" />
      <span className="hidden sm:inline">Wellness Support</span>
    </Link>
  );
}
