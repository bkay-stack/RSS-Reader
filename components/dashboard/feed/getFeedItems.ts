import { createClient } from "@/lib/supabase/server";
import { sanitizeUrl } from "@/lib/sanitizeUrl";
import type { ArticleItem } from "./FeedItem";

// How many posts the dashboard shows (newest first). Nothing else is hidden or deleted.
const FEED_LIMIT = 24;
export type SortOrder = "newest" | "oldest";

function unwrap<T>(value: T | T[] | null | undefined): T | undefined {
  return Array.isArray(value) ? value[0] : (value ?? undefined);
}

// The database's security rules only return the signed-in user's own feeds.
export async function getFeedItems(
  supabase: Awaited<ReturnType<typeof createClient>>,
  sort: SortOrder = "newest",
  options: { ids?: string[] } = {},
): Promise<ArticleItem[]> {
  const base = supabase.from("feed_items").select(
    `
      id,
      title,
      excerpt,
      url,
      published_at,
      fetched_at,
      feeds!inner (
        title,
        site_url,
        user_feeds!inner (
          category_id,
          categories ( name )
        )
      ),
      user_item_state (
        is_read,
        is_saved
      )
    `,
  );

  const { data, error } = options.ids
    ? await base.in("id", options.ids) // search: exactly these posts
    : await base
        .order("published_at", {
          ascending: sort === "oldest",
          nullsFirst: false,
        })
        .order("id", { ascending: sort === "oldest" })
        .limit(FEED_LIMIT);

  if (error) {
    throw new Error(`feed items fetch failed: ${error.message}`);
  }

  return data.map((item) => {
    const feed = unwrap(item.feeds);
    const userFeed = feed ? unwrap(feed.user_feeds) : undefined;
    const category = userFeed ? unwrap(userFeed.categories) : undefined;

    return {
      id: item.id,
      title: item.title,
      excerpt: item.excerpt ?? "",
      // Links are re-checked on read (see lib/sanitizeUrl.ts). Rows stored
      // before ingest sanitization may still hold `javascript:` URLs or
      // relative links ("/posts/1"), which get completed with the site URL.
      url: sanitizeUrl(item.url, feed?.site_url),
      publishedAt: item.published_at ?? new Date().toISOString(),
      fetchedAt: item.fetched_at,
      source: {
        name: feed?.title ?? "",
        siteUrl: sanitizeUrl(feed?.site_url),
      },
      category: category?.name ?? "Uncategorized",
      isRead: item.user_item_state[0]?.is_read ?? false,
      isSaved: item.user_item_state[0]?.is_saved ?? false,
    };
  });
}
