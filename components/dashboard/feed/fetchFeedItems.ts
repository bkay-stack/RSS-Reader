import type { ArticleItem } from "./FeedItem";
import type { ReadScope } from "@/lib/feed/readState";
import type { SortOrder } from "./getFeedItems";
import { scopeParams } from "./feedScope";

type FetchOptions = { sort: SortOrder; scope: ReadScope; offset?: number };

// Loads articles in the browser, starting after the first `offset` ones.
export async function fetchFeedItems({
  sort,
  scope,
  offset = 0,
}: FetchOptions): Promise<ArticleItem[]> {
  const response = await fetch(
    `/api/feed-items?sort=${sort}&offset=${offset}&${scopeParams(scope)}`,
    { cache: "no-store" },
  );

  if (!response.ok) {
    throw new Error("Failed to load feed items");
  }

  const payload: { items: ArticleItem[] } = await response.json();

  return payload.items;
}
