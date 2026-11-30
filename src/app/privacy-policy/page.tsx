export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-[32px] border border-rose-100 bg-white p-8 shadow-card sm:p-12">
        <h1 className="font-display text-3xl font-bold text-brand-ink sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-2 text-xs text-brand-muted">
          Effective Date: January 1, 2026 • STRIOVEDA Wellness Pvt. Ltd.
        </p>

        <div className="mt-8 space-y-6 text-sm leading-7 text-brand-muted">
          <section>
            <h2 className="text-base font-bold text-brand-ink">
              1. Information We Collect
            </h2>
            <p className="mt-2">
              When you register on STRIOVEDA via mobile OTP authentication, we
              collect your verified mobile number, full name, email address,
              age, gender, and optional wellness preferences so our certified
              experts can personalize your programs, diet plans, and live class
              experience.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-brand-ink">
              2. Payment &amp; Transaction Security
            </h2>
            <p className="mt-2">
              Online payments are processed through Razorpay using encrypted
              payment gateways. STRIOVEDA does not store full credit/debit card
              numbers or UPI PINs on our servers. We store only order references,
              Razorpay payment IDs, and status records for your dashboard and
              refund tracking.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-brand-ink">
              3. How We Use Your Data
            </h2>
            <p className="mt-2">
              Your details are used strictly to deliver purchased programs,
              schedule live classes and 1-on-1 consultations, send OTP login
              codes and booking notifications, and improve member support. We
              never sell your personal health or contact information to third
              parties.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-brand-ink">
              4. Contact Privacy Officer
            </h2>
            <p className="mt-2">
              For data access, correction, or deletion requests, email{" "}
              <span className="font-semibold text-brand-rose">
                care@strioveda.com
              </span>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
