import type { QueryClient } from "@tanstack/react-query";
import type { ArticleItem } from "./FeedItem";

const FEED_KEY = ["feed-items"];

// The marks a user can put on an article.
export type ItemMarks = Pick<ArticleItem, "isRead" | "isSaved">;

// Update cached lists in the browser after a save. Leave out itemId for every article.
export function setCachedMarks(
  queryClient: QueryClient,
  marks: Partial<ItemMarks>,
  itemId?: string,
) {
  queryClient.setQueriesData<ArticleItem[]>({ queryKey: FEED_KEY }, (items) =>
    items?.map((item) =>
      itemId === undefined || item.id === itemId ? { ...item, ...marks } : item,
    ),
  );
}

// New articles arrived: load the cached lists again.
export function reloadCachedFeeds(queryClient: QueryClient) {
  return queryClient.invalidateQueries({ queryKey: FEED_KEY });
}
