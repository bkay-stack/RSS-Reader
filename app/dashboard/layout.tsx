import DashboardNavbar from "@/components/dashboard/navbar";
import { getSidebarData } from "@/components/dashboard/getSidebarData";
import Sidebar from "@/components/dashboard/sidebar";
import { getAccount } from "@/lib/account/getAccount";
import { requireUser } from "@/lib/supabase/requireUser";
import { Providers } from "@/components/shared/Providers";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Real auth gate — the proxy alone can be skipped (see requireUser).
  // The sidebar loads at the same time; it can only ever return the user's own rows.
  const [user, sidebar] = await Promise.all([requireUser(), getSidebarData()]);

  return (
    <Providers>
      <div className="bg-bg-primary text-text-primary flex flex-col h-screen w-full font-sans overflow-hidden">
        <DashboardNavbar sidebar={sidebar} account={getAccount(user)} />
        <div className="flex flex-1 min-h-0">
          <Sidebar data={sidebar} />
          <main className="flex-1 overflow-y-auto">{children}</main>
        </div>
      </div>
    </Providers>
  );
}
