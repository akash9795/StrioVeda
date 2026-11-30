export default function TermsAndConditionsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-[32px] border border-rose-100 bg-white p-8 shadow-card sm:p-12">
        <h1 className="font-display text-3xl font-bold text-brand-ink sm:text-4xl">
          Terms &amp; Conditions
        </h1>
        <p className="mt-2 text-xs text-brand-muted">
          Effective Date: January 1, 2026 • STRIOVEDA Wellness Pvt. Ltd.
        </p>

        <div className="mt-8 space-y-6 text-sm leading-7 text-brand-muted">
          <section>
            <h2 className="text-base font-bold text-brand-ink">
              1. Wellness Guidance Disclaimer
            </h2>
            <p className="mt-2">
              STRIOVEDA programs, fitness classes, and nutrition plans are
              designed for holistic lifestyle, fitness, and dietary support.
              They do not replace emergency medical intervention or prescription
              medical care from your physician.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-brand-ink">
              2. OTP Account Usage
            </h2>
            <p className="mt-2">
              Access to STRIOVEDA accounts is authenticated via one-time
              passcodes (OTP) sent to your registered mobile number. You are
              responsible for keeping your phone and OTP codes confidential.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-brand-ink">
              3. Bookings, Cancellations &amp; Refunds
            </h2>
            <p className="mt-2">
              Upcoming class and consultation bookings may be cancelled from
              your dashboard prior to session start. Eligible refunds on paid
              orders are processed back to the original payment method via
              Razorpay within 5–7 business days.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-brand-ink">
              4. Governing Law
            </h2>
            <p className="mt-2">
              These terms are governed by the laws of India, with jurisdiction in
              Bengaluru, Karnataka.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
