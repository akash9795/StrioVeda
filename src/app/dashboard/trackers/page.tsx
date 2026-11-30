import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { TrackersClient } from "@/components/dashboard/TrackersClient";

export const dynamic = "force-dynamic";

export default async function DashboardTrackersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return <TrackersClient initialWeightKg={user.weightKg || 60} />;
}
