import type { QueryClient } from "@tanstack/react-query";
import type { ArticleItem } from "./FeedItem";

const FEED_KEY = "feed-items";

// Every cached list starts with this, so the functions below can find it.
// scopeKey says which articles it covers: everything, or one topic or source.
export const feedListKey = (scopeKey: string, ...rest: (string | number)[]) => [
  FEED_KEY,
  scopeKey,
  ...rest,
];

// The marks a user can put on an article.
export type ItemMarks = Pick<ArticleItem, "isRead" | "isSaved">;

// Update cached lists in the browser after a save. Leave out itemIds for every article.
export function setCachedMarks(
  queryClient: QueryClient,
  marks: Partial<ItemMarks>,
  { itemIds, scopeKey }: { itemIds?: string[]; scopeKey?: string } = {},
) {
  const queryKey = scopeKey ? feedListKey(scopeKey) : [FEED_KEY];
  queryClient.setQueriesData<ArticleItem[]>({ queryKey }, (items) =>
    items?.map((item) =>
      !itemIds || itemIds.includes(item.id) ? { ...item, ...marks } : item,
    ),
  );
}

// New articles arrived: load the cached lists again.
export function reloadCachedFeeds(queryClient: QueryClient) {
  return queryClient.invalidateQueries({ queryKey: [FEED_KEY] });
}
