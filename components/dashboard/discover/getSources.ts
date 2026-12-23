import feedsData from "@/data/sample-feeds.json";
import { sanitizeUrl } from "@/lib/sanitizeUrl";
import type { createClient } from "@/lib/supabase/server";

export type Source = {
  feedUrl: string;
  siteUrl: string;
  name: string;
  description: string;
  isFollowed: boolean;
  isStarred: boolean;
};

export type SourceTopic = { name: string; sources: Source[] };

// Every source in our list, by topic, and whether the user follows it.
// The database's security rules only return the user's own user_feeds rows.
export async function getSources(
  supabase: Awaited<ReturnType<typeof createClient>>,
): Promise<SourceTopic[]> {
  const { data, error } = await supabase
    .from("feeds")
    .select("feed_url, title, site_url, user_feeds ( starred_at )")
    .order("title");

  if (error) throw new Error(`sources fetch failed: ${error.message}`);

  const follows = new Map(
    data.map((feed) => [feed.feed_url, feed.user_feeds[0]]),
  );

  const builtInUrls = new Set(
    feedsData.categories.flatMap((c) => c.feeds.map((feed) => feed.feedUrl)),
  );
  // Sources the user added by address.
  const ownSources = data
    .filter((feed) => !builtInUrls.has(feed.feed_url) && feed.user_feeds.length > 0)
    .map((feed) => ({
      feedUrl: feed.feed_url,
      siteUrl: sanitizeUrl(feed.site_url),
      name: feed.title,
      description: feed.feed_url,
      isFollowed: true,
      isStarred: Boolean(feed.user_feeds[0].starred_at),
    }));

  const topics = feedsData.categories.map((category) => ({
    name: category.name,
    sources: category.feeds
      // A source that isn't in the database yet can't be followed.
      .filter((feed) => follows.has(feed.feedUrl))
      .map((feed) => ({
        feedUrl: feed.feedUrl,
        siteUrl: feed.siteUrl,
        name: feed.title,
        description: feed.description,
        isFollowed: Boolean(follows.get(feed.feedUrl)),
        isStarred: Boolean(follows.get(feed.feedUrl)?.starred_at),
      })),
  }));

  return ownSources.length > 0
    ? [{ name: "Added by you", sources: ownSources }, ...topics]
    : topics;
}
