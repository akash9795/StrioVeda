"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { Tag, ShieldCheck, Lock, Calendar, Clock, AlertCircle } from "lucide-react";
import { formatInr } from "@/lib/utils";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (res: unknown) => void) => void;
    };
  }
}

interface CheckoutClientProps {
  itemType: "PROGRAM" | "FITNESS_CLASS" | "NUTRITION_PLAN" | "CONSULTATION" | "SUBSCRIPTION";
  itemId: string;
  itemTitle: string;
  itemSubtitle: string;
  subtotalInr: number;
  bookingDate?: string | null;
  bookingSlot?: string | null;
  notes?: string | null;
}

export function CheckoutClient({
  itemType,
  itemId,
  itemTitle,
  itemSubtitle,
  subtotalInr,
  bookingDate,
  bookingSlot,
  notes,
}: CheckoutClientProps) {
  const router = useRouter();
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    description: string;
    discountInr: number;
    finalTotalInr: number;
  } | null>(null);
  const [couponError, setCouponError] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const [loading, setLoading] = useState(false);

  const finalAmount = appliedCoupon ? appliedCoupon.finalTotalInr : subtotalInr;

  async function handleApplyCoupon(e: React.FormEvent) {
    e.preventDefault();
    setCouponError("");
    if (!couponInput.trim()) return;
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput, subtotalInr }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCouponError(data.error || "Invalid coupon");
        setAppliedCoupon(null);
        return;
      }
      setAppliedCoupon(data);
    } catch {
      setCouponError("Unable to validate coupon.");
    }
  }

  async function handleCheckout() {
    setLoading(true);
    setPaymentError("");

    try {
      const res = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemType,
          itemId,
          couponCode: appliedCoupon?.code || null,
          bookingDate: bookingDate || null,
          bookingSlot: bookingSlot || null,
          notes: notes || null,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setPaymentError(data.error || "Unable to initiate payment order.");
        setLoading(false);
        return;
      }

      if (!window.Razorpay) {
        setPaymentError(
          "Razorpay checkout script is still loading. Please try again in a moment."
        );
        setLoading(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: data.razorpayKeyId,
        amount: data.amountInPaise,
        currency: data.currency,
        name: "STRIOVEDA",
        description: data.itemTitle,
        order_id: data.razorpayOrderId,
        prefill: data.prefill,
        theme: { color: "#E85D75" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await fetch("/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: data.orderId,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) {
              router.push(
                `/payment/failure?orderNumber=${encodeURIComponent(
                  data.orderNumber
                )}&reason=${encodeURIComponent(
                  verifyData.error || "Verification failed"
                )}`
              );
              return;
            }
            router.push(
              `/payment/success?orderNumber=${encodeURIComponent(
                verifyData.order.orderNumber
              )}&item=${encodeURIComponent(verifyData.order.itemTitle)}`
            );
          } catch {
            router.push(
              `/payment/failure?orderNumber=${encodeURIComponent(
                data.orderNumber
              )}&reason=Network+verification+error`
            );
          }
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
          },
        },
      });

      rzp.on("payment.failed", (failureEvent: unknown) => {
        const err = failureEvent as { error?: { description?: string } };
        router.push(
          `/payment/failure?orderNumber=${encodeURIComponent(
            data.orderNumber
          )}&reason=${encodeURIComponent(
            err?.error?.description || "Payment was declined or cancelled."
          )}`
        );
      });

      rzp.open();
    } catch {
      setPaymentError("Network error while creating payment order.");
      setLoading(false);
    }
  }

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
      />

      <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        {/* Order Summary */}
        <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card sm:p-8">
          <span className="rounded-full bg-brand-blush px-3 py-1 text-xs font-bold uppercase text-brand-rose">
            {itemType.replace("_", " ")}
          </span>
          <h1 className="mt-3 font-display text-3xl font-bold text-brand-ink">
            Confirm Your Booking &amp; Checkout
          </h1>
          <p className="mt-1 text-sm text-brand-muted">
            Review your selection and apply any promo code before paying via
            Razorpay.
          </p>

          <div className="mt-6 rounded-2xl border border-rose-100 bg-brand-cream/70 p-5">
            <h2 className="text-lg font-bold text-brand-ink">{itemTitle}</h2>
            <p className="mt-0.5 text-xs text-brand-muted">{itemSubtitle}</p>

            {(bookingDate || bookingSlot) && (
              <div className="mt-3 flex flex-wrap gap-3 text-xs font-semibold text-brand-ink">
                {bookingDate && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1">
                    <Calendar className="h-3.5 w-3.5 text-brand-rose" />
                    {bookingDate}
                  </span>
                )}
                {bookingSlot && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1">
                    <Clock className="h-3.5 w-3.5 text-brand-lavender" />
                    {bookingSlot}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Coupon Form */}
          <form onSubmit={handleApplyCoupon} className="mt-6">
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-brand-ink">
              <Tag className="h-4 w-4 text-brand-rose" />
              Have a Coupon Code? (Try STRIO10 or WELCOME500)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="Enter coupon code"
                className="flex-1 rounded-xl border border-rose-200 px-3.5 py-2.5 text-sm font-semibold uppercase outline-none focus:border-brand-rose"
              />
              <button
                type="submit"
                className="rounded-xl border border-brand-rose bg-brand-blush px-5 py-2.5 text-xs font-bold text-brand-rose hover:bg-brand-rose hover:text-white"
              >
                Apply
              </button>
            </div>
            {couponError && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {couponError}
              </p>
            )}
            {appliedCoupon && (
              <p className="mt-1.5 text-xs font-semibold text-brand-sage">
                Applied {appliedCoupon.code}: −{formatInr(appliedCoupon.discountInr)} (
                {appliedCoupon.description})
              </p>
            )}
          </form>
        </div>

        {/* Payment Breakdown Card */}
        <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-wellness sm:p-8">
          <h2 className="text-lg font-bold text-brand-ink">Payment Summary</h2>

          <div className="mt-5 space-y-3 border-b border-rose-50 pb-5 text-sm">
            <div className="flex justify-between text-brand-muted">
              <span>Program / Plan Subtotal</span>
              <span className="font-semibold text-brand-ink">
                {formatInr(subtotalInr)}
              </span>
            </div>
            <div className="flex justify-between text-brand-muted">
              <span>Coupon Discount</span>
              <span className="font-semibold text-brand-sage">
                {appliedCoupon
                  ? `−${formatInr(appliedCoupon.discountInr)}`
                  : "₹0"}
              </span>
            </div>
            <div className="flex justify-between text-brand-muted">
              <span>Taxes &amp; Platform Fee</span>
              <span className="font-semibold text-brand-ink">Included</span>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <span className="text-base font-bold text-brand-ink">
              Total Payable
            </span>
            <span className="text-3xl font-extrabold text-brand-ink">
              {formatInr(finalAmount)}
            </span>
          </div>

          {appliedCoupon && (
            <div className="mt-3 rounded-2xl border border-emerald-200 bg-brand-mint px-4 py-2.5 text-center text-xs font-bold text-brand-sage">
              Your Total Saving: {formatInr(appliedCoupon.discountInr)}
            </div>
          )}

          {paymentError && (
            <div className="mt-4 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{paymentError}</span>
            </div>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={handleCheckout}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl wellness-cta-gradient px-6 py-4 text-sm font-bold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {loading
              ? "Preparing Razorpay Checkout..."
              : `Pay ${formatInr(finalAmount)} Securely via Razorpay`}
          </button>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-brand-muted">
            <ShieldCheck className="h-4 w-4 text-brand-sage" />
            256-bit encrypted • Verified server-side via Razorpay India
          </p>
        </div>
      </div>
    </>
  );
}
