import { Suspense } from "react";
import { OtpAuthFlow } from "@/components/auth/OtpAuthFlow";

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm text-brand-muted">Loading login...</div>}>
      <OtpAuthFlow mode="login" initialStep="PHONE" />
    </Suspense>
  );
}
