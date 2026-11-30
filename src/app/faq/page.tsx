import Link from "next/link";
import { getFaqsList } from "@/services/catalog.service";
import { Accordion } from "@/components/ui/Accordion";

export const dynamic = "force-dynamic";

export default async function FaqPage() {
  const faqs = await getFaqsList();

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-[32px] border border-rose-100 bg-gradient-to-br from-brand-blush via-white to-brand-lilac p-8 text-center sm:p-12">
        <span className="inline-block rounded-full bg-white px-4 py-1 text-xs font-bold uppercase tracking-wider text-brand-rose shadow-sm">
          Frequently Asked Questions
        </span>
        <h1 className="mt-3 font-display text-4xl font-bold text-brand-ink">
          Answers to your wellness &amp; membership questions
        </h1>
        <p className="mt-3 text-sm text-brand-muted sm:text-base">
          Still unsure which program fits best?{" "}
          <Link href="/consultations" className="font-bold text-brand-rose underline">
            Book a complimentary intro consultation
          </Link>
          .
        </p>
      </div>

      <div className="mt-10">
        <Accordion items={faqs} />
      </div>
    </div>
  );
}
