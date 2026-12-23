import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/account/PageHeader";
import GuestNotice from "@/components/dashboard/account/settings/GuestNotice";
import { requireUser } from "@/lib/supabase/requireUser";

// The settings page runs in the browser, so its title has to live here.
export const metadata: Metadata = {
  title: { default: "Settings", template: "%s · Frontpage" },
};

export default async function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  if (!user.is_anonymous) return children;

  // Guests have no settings, on any of these pages.
  return (
    <div className="stagger-in flex flex-col gap-6">
      <PageHeader
        title="Settings"
        description="Customize your reading experience."
        backHref="/dashboard"
        backLabel="Back to dashboard"
      />
      <GuestNotice text="Settings need an account. Create one to change them, and keep the sources you follow." />
    </div>
  );
}
