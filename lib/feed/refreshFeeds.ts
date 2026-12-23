"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { claimFeedsToFetch } from "@/lib/feed/claimFeedsToFetch";
import { fetchAllFeeds } from "@/lib/feed/fetchAllFeeds";
import { storeFeedItems } from "@/lib/feed/storeFeedItems";

export type RefreshResult = { error: string } | { newCount: number };

type UserFeedRow = { feed_id: string };

function toFeedId(row: UserFeedRow) {
  return row.feed_id;
}

// Checks the user's feeds, except those somebody checked in the last `minutes`.
export async function refreshFeeds(minutes = 1): Promise<RefreshResult> {
  // Anyone can call a server action, so keep the number in range.
  const cooldownMinutes = Math.min(Math.max(Number(minutes) || 1, 1), 60);

  // 1. Who is calling?
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in" };

  // 2. Which feeds are theirs?
  const { data: rows, error } = await supabase
    .from("user_feeds")
    .select("feed_id")
    .eq("user_id", user.id);

  if (error || !rows) {
    console.error("refreshFeeds: could not load feeds:", error);
    return { error: "Could not load your feeds" };
  }
  if (rows.length === 0) return { newCount: 0 };

  // 3. Fetch and save
  try {
    const admin = createAdminClient();
    const feedIds = await claimFeedsToFetch(admin, rows.map(toFeedId), cooldownMinutes);
    if (feedIds.length === 0) return { newCount: 0 };

    const results = await fetchAllFeeds(supabase, feedIds);
    const newCount = await storeFeedItems(admin, results);
    return { newCount };
  } catch (err) {
    console.error("refreshFeeds failed:", err);
    return { error: "Could not refresh your feeds" };
  }
}
