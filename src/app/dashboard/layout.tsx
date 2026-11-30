import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/dashboard");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[260px_1fr] lg:items-start">
        <DashboardSidebar
          userName={user.fullName || "STRIOVEDA Member"}
          phone={user.phone}
          isAdmin={user.role === "ADMIN"}
        />
        <div className="min-w-0 space-y-6">{children}</div>
      </div>
    </div>
  );
}
