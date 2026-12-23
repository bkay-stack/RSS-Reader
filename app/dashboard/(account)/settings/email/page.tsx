import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/account/PageHeader";
import EmailSettings from "@/components/dashboard/account/settings/EmailSettings";
import { requireUser } from "@/lib/supabase/requireUser";

export const metadata: Metadata = { title: "Email address" };

export default async function EmailSettingsPage() {
  const user = await requireUser();

  return (
    <div className="stagger-in flex flex-col gap-6">
      <PageHeader
        title="Email address"
        description="We'll send a link to confirm the new address."
        backHref="/dashboard/settings"
        backLabel="Back to settings"
      />
      <EmailSettings user={user} />
    </div>
  );
}
