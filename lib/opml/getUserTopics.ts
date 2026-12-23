import type { createClient } from "@/lib/supabase/server";
import type { OpmlTopic } from "./buildOpml";
import { DEFAULT_TOPIC } from "./parseOpml";

// The sources the user follows, by topic.
// The database's security rules only return the signed-in user's own rows.
export async function getUserTopics(
  supabase: Awaited<ReturnType<typeof createClient>>,
): Promise<OpmlTopic[]> {
  const { data, error } = await supabase
    .from("user_feeds")
    .select("custom_title, feeds ( title, feed_url, site_url ), categories ( name )")
    .order("created_at");

  if (error) throw new Error(`user sources fetch failed: ${error.message}`);

  const topics = new Map<string, OpmlTopic>();
  for (const row of data) {
    // Supabase types these as lists, but each row has one of each.
    const feed = [row.feeds].flat()[0];
    if (!feed) continue;
    const name = [row.categories].flat()[0]?.name ?? DEFAULT_TOPIC;
    const topic: OpmlTopic = topics.get(name) ?? { name, feeds: [] };
    topic.feeds.push({
      title: row.custom_title || feed.title,
      feedUrl: feed.feed_url,
      siteUrl: feed.site_url ?? "",
    });
    topics.set(name, topic);
  }
  return [...topics.values()];
}
