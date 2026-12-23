import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/account/PageHeader";
import TopicsForm from "@/components/topics/TopicsForm";
import { requireUser } from "@/lib/supabase/requireUser";
import { createClient } from "@/lib/supabase/server";
import { getSelectedTopics } from "@/lib/topics/getTopics";

export const metadata: Metadata = { title: "Your topics" };

export default async function TopicsPage() {
  const supabase = await createClient();
  const [selected] = await Promise.all([
    getSelectedTopics(supabase),
    requireUser(),
  ]);

  return (
    <div className="stagger-in flex flex-col gap-6">
      <PageHeader
        title="Your topics"
        description="Your feed only shows articles from the topics you pick."
        backHref="/dashboard/settings"
        backLabel="Back to settings"
      />
      <TopicsForm initialSelected={selected} />
    </div>
  );
}
