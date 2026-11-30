"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function MarkNotificationsReadButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function markRead() {
    setLoading(true);
    try {
      await fetch("/api/dashboard", { method: "PATCH" });
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      disabled={loading}
      onClick={markRead}
      className="text-xs font-bold text-brand-rose hover:underline disabled:opacity-50"
    >
      {loading ? "Updating..." : "Mark all read"}
    </button>
  );
}
