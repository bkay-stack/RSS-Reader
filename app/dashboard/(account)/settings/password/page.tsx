import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/account/PageHeader";
import PasswordSettings from "@/components/dashboard/account/settings/PasswordSettings";
import { requireUser } from "@/lib/supabase/requireUser";

export const metadata: Metadata = { title: "Password" };

export default async function PasswordSettingsPage() {
  const user = await requireUser();

  return (
    <div className="stagger-in flex flex-col gap-6">
      <PageHeader
        title="Password"
        description="Change the password you sign in with."
        backHref="/dashboard/settings"
        backLabel="Back to settings"
      />
      <PasswordSettings user={user} />
    </div>
  );
}
