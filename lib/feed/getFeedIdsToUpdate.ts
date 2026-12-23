import type { SupabaseClient } from "@supabase/supabase-js";
import feedsData from "../../data/sample-feeds.json";

const builtInUrls = new Set(
  feedsData.categories.flatMap((c) => c.feeds.map((feed) => feed.feedUrl)),
);

// The feeds the scheduled job downloads: the built-in ones, and the ones people
// added and still follow.
export async function getFeedIdsToUpdate(
  admin: SupabaseClient,
): Promise<string[]> {
  const { data, error } = await admin
    .from("feeds")
    .select("id, feed_url, user_feeds ( id )")
    .limit(1, { referencedTable: "user_feeds" }); // one follower is enough

  if (error) throw new Error(`could not load feeds: ${error.message}`);
  return data
    .filter((feed) => builtInUrls.has(feed.feed_url) || feed.user_feeds.length > 0)
    .map((feed) => feed.id);
}
