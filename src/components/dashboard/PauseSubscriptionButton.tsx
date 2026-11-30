"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function PauseSubscriptionButton({
  subscriptionId,
  status,
}: {
  subscriptionId: string;
  status: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  if (status !== "ACTIVE" && status !== "PAUSED") {
    return null;
  }

  async function togglePause() {
    setLoading(true);
    try {
      const res = await fetch(`/api/subscriptions/${subscriptionId}/pause`, {
        method: "POST",
      });
      if (res.ok) router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      disabled={loading}
      onClick={togglePause}
      className="rounded-xl border border-violet-200 bg-brand-lilac px-3 py-1.5 text-xs font-bold text-brand-lavender transition hover:bg-brand-lavender hover:text-white disabled:opacity-50"
    >
      {loading
        ? "Updating..."
        : status === "PAUSED"
        ? "Resume Plan"
        : "Pause Plan"}
    </button>
  );
}
