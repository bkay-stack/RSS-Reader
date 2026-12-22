import feedsData from "@/data/sample-feeds.json";
import type { createClient } from "@/lib/supabase/server";

export type Source = {
  feedUrl: string;
  siteUrl: string;
  name: string;
  description: string;
  isFollowed: boolean;
};

export type SourceTopic = { name: string; sources: Source[] };

// Every source in our list, by topic, and whether the user follows it.
// The database's security rules only return the user's own user_feeds rows.
export async function getSources(
  supabase: Awaited<ReturnType<typeof createClient>>,
): Promise<SourceTopic[]> {
  const { data, error } = await supabase
    .from("feeds")
    .select("feed_url, user_feeds ( id )");

  if (error) throw new Error(`sources fetch failed: ${error.message}`);

  const isFollowed = new Map(
    data.map((feed) => [feed.feed_url, feed.user_feeds.length > 0]),
  );

  return feedsData.categories.map((category) => ({
    name: category.name,
    sources: category.feeds
      // A source that isn't in the database yet can't be followed.
      .filter((feed) => isFollowed.has(feed.feedUrl))
      .map((feed) => ({
        feedUrl: feed.feedUrl,
        siteUrl: feed.siteUrl,
        name: feed.title,
        description: feed.description,
        isFollowed: isFollowed.get(feed.feedUrl) ?? false,
      })),
  }));
}
