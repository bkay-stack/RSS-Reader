import type { QueryClient } from "@tanstack/react-query";
import type { ArticleItem } from "./FeedItem";

const FEED_KEY = ["feed-items"];

// Update saved lists in the browser after a save. Leave out itemId for every article.
export function setCachedRead(
  queryClient: QueryClient,
  isRead: boolean,
  itemId?: string,
) {
  queryClient.setQueriesData<ArticleItem[]>({ queryKey: FEED_KEY }, (items) =>
    items?.map((item) =>
      itemId === undefined || item.id === itemId ? { ...item, isRead } : item,
    ),
  );
}

// New articles arrived: load the saved lists again.
export function reloadCachedFeeds(queryClient: QueryClient) {
  return queryClient.invalidateQueries({ queryKey: FEED_KEY });
}
