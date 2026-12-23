import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/account/PageHeader";
import ProfileHeader from "@/components/dashboard/account/profile/ProfileHeader";
import ProfileStats from "@/components/dashboard/account/profile/ProfileStats";
import ProfileTopics from "@/components/dashboard/account/profile/ProfileTopics";
import { getSidebarData } from "@/components/dashboard/getSidebarData";
import { getAccount } from "@/lib/account/getAccount";
import { getReadingStats } from "@/lib/account/getReadingStats";
import { requireUser } from "@/lib/supabase/requireUser";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const supabase = await createClient();

  const [user, stats, { categories }] = await Promise.all([
    requireUser(),
    getReadingStats(supabase),
    getSidebarData(),
  ]);

  return (
    <div className="stagger-in flex flex-col gap-5">
      <PageHeader
        title="Profile"
        description="Your account and reading activity."
        backHref="/dashboard"
        backLabel="Back to dashboard"
      />
      <ProfileHeader account={getAccount(user)} />
      <ProfileStats stats={stats} />
      <ProfileTopics topics={categories} />
    </div>
  );
}
