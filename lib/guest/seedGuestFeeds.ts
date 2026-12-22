"use server";

import feedsData from "@/data/sample-feeds.json";
import { createClient } from "@/lib/supabase/server";
import { saveTopics } from "@/lib/topics/saveTopics";

// Gives a new guest every topic, so their feed isn't empty.
export async function seedGuestFeeds() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.is_anonymous) return { failed: [] as string[] };

  // A returning guest keeps the feeds they already have.
  const { count } = await supabase
    .from("user_feeds")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);
  if (count) return { failed: [] as string[] };

  return saveTopics(
    supabase,
    user,
    feedsData.categories.map((c) => c.name),
    { chosenByUser: false },
  );
}
