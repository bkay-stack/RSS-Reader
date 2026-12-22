import type { ArticleItem } from "@/components/dashboard/feed/FeedItem";

const time = (item: ArticleItem) => Date.parse(item.publishedAt ?? "") || 0;
const newestFirst = (a: ArticleItem, b: ArticleItem) => time(b) - time(a);

// Picks a topic's articles. Each source gives its newest one first, then its
// second newest, and so on, so a busy source can't fill the whole topic.
export function pickArticles(
  sources: ArticleItem[][], // one list per source, newest first
  limit: number,
): ArticleItem[] {
  return sources
    .flatMap((items) => items.map((item, turn) => ({ item, turn })))
    .sort((a, b) => a.turn - b.turn || newestFirst(a.item, b.item))
    .slice(0, limit)
    .map(({ item }) => item)
    .sort(newestFirst);
}
