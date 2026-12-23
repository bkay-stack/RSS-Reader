import type { Metadata } from "next";
import Discover from "@/components/dashboard/discover/Discover";
import { getSources } from "@/components/dashboard/discover/getSources";
import { getSidebarData } from "@/components/dashboard/getSidebarData";
import { requireUser } from "@/lib/supabase/requireUser";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Discover" };

export default async function DiscoverPage() {
  const supabase = await createClient();
  // Check the user and load the sources at the same time.
  const [topics, sidebar, user] = await Promise.all([
    getSources(supabase),
    getSidebarData(),
    requireUser(),
  ]);

  return (
    <Discover
      topics={topics}
      ownTopicNames={sidebar.categories.map((category) => category.name)}
      isGuest={user.is_anonymous === true}
    />
  );
}
