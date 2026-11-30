import { getExpertsList } from "@/services/catalog.service";
import { ConsultationBookingWidget } from "@/components/booking/ConsultationBookingWidget";

export const dynamic = "force-dynamic";

export default async function ConsultationsPage({
  searchParams,
}: {
  searchParams: Promise<{ expert?: string }>;
}) {
  const { expert } = await searchParams;
  const experts = await getExpertsList();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-[32px] border border-rose-100 bg-gradient-to-br from-brand-blush via-white to-brand-mint/50 p-8 sm:p-12">
        <span className="inline-block rounded-full bg-white px-4 py-1 text-xs font-bold uppercase tracking-wider text-brand-rose shadow-sm">
          1-on-1 Expert Consultation
        </span>
        <h1 className="mt-3 font-display text-4xl font-bold text-brand-ink sm:text-5xl">
          Book your personal session with a{" "}
          <span className="wellness-gradient-text">certified specialist</span>
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-brand-muted">
          Speak directly with a women&apos;s clinical nutritionist, fitness
          trainer, or holistic wellness coach. Choose a complimentary 15-minute
          discovery call or book a full 45-minute care consultation.
        </p>
      </div>

      <div className="mt-10">
        <ConsultationBookingWidget
          experts={experts}
          initialExpertSlug={expert}
        />
      </div>
    </div>
  );
}
