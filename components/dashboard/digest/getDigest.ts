import type { createClient } from "@/lib/supabase/server";
import type { ArticleItem } from "@/components/dashboard/feed/FeedItem";
import {
  toArticleItem,
  unwrap,
  type ArticleRow,
} from "@/components/dashboard/feed/getFeedItems";
import { pickArticles } from "./pickArticles";

const PER_TOPIC = 4;
const DAY_MS = 24 * 60 * 60 * 1000;

const RANGE_DAYS = { day: 1, week: 7 };
export type DigestRange = keyof typeof RANGE_DAYS;

// An article as it comes back inside its source.
type SourceArticleRow = Omit<ArticleRow, "feeds"> & {
  user_item_state: { is_read: boolean; is_saved: boolean }[];
};

export type DigestTopic = { id: string; name: string; items: ArticleItem[] };

// The latest articles from each of the user's topics.
// The database's security rules only return the signed-in user's own topics.
export async function getDigest(
  supabase: Awaited<ReturnType<typeof createClient>>,
  range: DigestRange,
): Promise<DigestTopic[]> {
  const since = new Date(Date.now() - RANGE_DAYS[range] * DAY_MS).toISOString();
  const articles = "user_feeds.feeds.feed_items";

  const { data, error } = await supabase
    .from("categories")
    .select(
      `
      id,
      name,
      user_feeds (
        feeds (
          title,
          site_url,
          feed_items (
            id,
            title,
            excerpt,
            url,
            published_at,
            fetched_at,
            user_item_state ( is_read, is_saved )
          )
        )
      )
    `,
    )
    .order("sort_order")
    .order("name")
    .gte(`${articles}.published_at`, since)
    .order("published_at", { ascending: false, referencedTable: articles })
    .limit(PER_TOPIC, { referencedTable: articles }); // per source

  if (error) throw new Error(`digest fetch failed: ${error.message}`);

  return data
    .map(({ id, name, user_feeds }) => {
      const sources = user_feeds.map((userFeed) => {
        const feed = unwrap(userFeed.feeds);
        const rows: SourceArticleRow[] = feed?.feed_items ?? [];
        return rows.map(({ user_item_state, ...row }) =>
          toArticleItem(
            {
              ...row,
              feeds: {
                title: feed?.title ?? "",
                site_url: feed?.site_url ?? null,
                user_feeds: { categories: { name } },
              },
            },
            {
              isRead: user_item_state[0]?.is_read ?? false,
              isSaved: user_item_state[0]?.is_saved ?? false,
            },
          ),
        );
      });
      return { id, name, items: pickArticles(sources, PER_TOPIC) };
    })
    .filter((topic) => topic.items.length > 0);
}
