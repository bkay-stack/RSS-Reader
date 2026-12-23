import { cookies } from "next/headers";
import DashboardNavbar from "@/components/dashboard/navbar";
import { getSidebarData } from "@/components/dashboard/getSidebarData";
import Sidebar from "@/components/dashboard/sidebar";
import { getAccount } from "@/lib/account/getAccount";
import { requireUser } from "@/lib/supabase/requireUser";
import { GuestProvider } from "@/components/shared/GuestProvider";
import { Providers } from "@/components/shared/Providers";
import { SettingsProvider } from "@/components/shared/SettingsProvider";
import AutoSync from "@/components/dashboard/AutoSync";
import { parseSettings, SETTINGS_COOKIE } from "@/lib/settings";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Real auth gate — the proxy alone can be skipped (see requireUser).
  // The sidebar loads at the same time; it can only ever return the user's own rows.
  const [user, sidebar] = await Promise.all([requireUser(), getSidebarData()]);
  const account = getAccount(user);
  const settings = parseSettings((await cookies()).get(SETTINGS_COOKIE)?.value);

  return (
    <Providers>
      <SettingsProvider initialSettings={settings}>
        <GuestProvider isGuest={account.isGuest}>
          <AutoSync />
          <div className="bg-bg-primary text-text-primary flex flex-col h-screen w-full font-sans overflow-hidden">
            <DashboardNavbar sidebar={sidebar} account={account} />
            <div className="flex flex-1 min-h-0">
              <Sidebar data={sidebar} />
              <main className="flex-1 overflow-y-auto">{children}</main>
            </div>
          </div>
        </GuestProvider>
      </SettingsProvider>
    </Providers>
  );
}
