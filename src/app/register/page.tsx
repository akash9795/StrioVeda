import { Suspense } from "react";
import { OtpAuthFlow } from "@/components/auth/OtpAuthFlow";

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm text-brand-muted">Loading registration...</div>}>
      <OtpAuthFlow mode="register" initialStep="PHONE" />
    </Suspense>
  );
}
