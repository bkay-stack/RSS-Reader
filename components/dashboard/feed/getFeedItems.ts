import { createClient } from "@/lib/supabase/server";
import { sanitizeUrl } from "@/lib/sanitizeUrl";
import type { ArticleItem } from "./FeedItem";
import type { ReadScope } from "@/lib/feed/readState";
import type { ItemMarks } from "./feedCache";
import { PAGE_SIZE } from "./pageSize";

export type SortOrder = "newest" | "oldest";

export function unwrap<T>(value: T | T[] | null | undefined): T | undefined {
  return Array.isArray(value) ? value[0] : (value ?? undefined);
}

type Many<T> = T | T[] | null;

// What the database sends back for one article.
export type ArticleRow = {
  id: string;
  title: string;
  excerpt: string | null;
  url: string;
  published_at: string | null;
  fetched_at: string;
  feeds: Many<{
    title: string;
    site_url: string | null;
    user_feeds: Many<{ categories: Many<{ name: string }> }>;
  }>;
};

export function toArticleItem(row: ArticleRow, marks: ItemMarks): ArticleItem {
  const feed = unwrap(row.feeds);
  const userFeed = unwrap(feed?.user_feeds);
  const category = unwrap(userFeed?.categories);

  return {
    id: row.id,
    title: row.title,
    excerpt: row.excerpt ?? "",
    // Links are re-checked on read (see lib/sanitizeUrl.ts). Rows stored
    // before ingest sanitization may still hold `javascript:` URLs or
    // relative links ("/posts/1"), which get completed with the site URL.
    url: sanitizeUrl(row.url, feed?.site_url),
    publishedAt: row.published_at ?? new Date().toISOString(),
    fetchedAt: row.fetched_at,
    source: {
      name: feed?.title ?? "",
      siteUrl: sanitizeUrl(feed?.site_url),
    },
    category: category?.name ?? "Uncategorized",
    ...marks,
  };
}

type FeedItemsOptions = {
  ids?: string[]; // exactly these posts, for search
  scope?: ReadScope;
  starredOnly?: boolean; // only sources the user starred
  offset?: number; // skip this many, for "load more"
};

// The database's security rules only return the signed-in user's own feeds.
export async function getFeedItems(
  supabase: Awaited<ReturnType<typeof createClient>>,
  sort: SortOrder = "newest",
  { ids, scope = {}, starredOnly = false, offset = 0 }: FeedItemsOptions = {},
): Promise<ArticleItem[]> {
  let base = supabase.from("feed_items").select(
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

  if (scope.feedId) base = base.eq("feed_id", scope.feedId);
  if (starredOnly) base = base.not("feeds.user_feeds.starred_at", "is", null);
  if (scope.categoryId) {
    base = base.eq("feeds.user_feeds.category_id", scope.categoryId);
  }

  const { data, error } = ids
    ? await base.in("id", ids)
    : await base
        .order("published_at", {
          ascending: sort === "oldest",
          nullsFirst: false,
        })
        .order("id", { ascending: sort === "oldest" })
        .range(offset, offset + PAGE_SIZE - 1);

  if (error) {
    throw new Error(`feed items fetch failed: ${error.message}`);
  }

  return data.map((row) =>
    toArticleItem(row, {
      isRead: row.user_item_state[0]?.is_read ?? false,
      isSaved: row.user_item_state[0]?.is_saved ?? false,
    }),
  );
}

// The user's saved articles, last saved first.
// Unlike the feed, this keeps articles from topics they no longer follow.
export async function getSavedItems(
  supabase: Awaited<ReturnType<typeof createClient>>,
): Promise<ArticleItem[]> {
  const { data, error } = await supabase
    .from("user_item_state")
    .select(
      `
      is_read,
      feed_items!inner (
        id,
        title,
        excerpt,
        url,
        published_at,
        fetched_at,
        feeds (
          title,
          site_url,
          user_feeds (
            categories ( name )
          )
        )
      )
    `,
    )
    .eq("is_saved", true)
    .order("saved_at", { ascending: false });

  if (error) {
    throw new Error(`saved items fetch failed: ${error.message}`);
  }

  return data.flatMap((state) => {
    const row = unwrap<ArticleRow>(state.feed_items);
    return row ? [toArticleItem(row, { isRead: state.is_read, isSaved: true })] : [];
  });
}
