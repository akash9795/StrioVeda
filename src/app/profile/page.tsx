import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { ProfileForm } from "@/components/dashboard/ProfileForm";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/profile");

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[260px_1fr] lg:items-start">
        <DashboardSidebar
          userName={user.fullName || "STRIOVEDA Member"}
          phone={user.phone}
          isAdmin={user.role === "ADMIN"}
        />
        <ProfileForm initialUser={user} />
      </div>
    </div>
  );
}
