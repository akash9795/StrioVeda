import { Suspense } from "react";
import { OtpAuthFlow } from "@/components/auth/OtpAuthFlow";

export default function VerifyOtpPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm text-brand-muted">Loading verification...</div>}>
      <OtpAuthFlow mode="login" initialStep="OTP" />
    </Suspense>
  );
}
