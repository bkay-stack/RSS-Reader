"use client";

import { startTransition, useEffect, useOptimistic, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { reloadCachedFeeds } from "./feedCache";
import { getNewItems, loadNewItems, recordVisit } from "@/lib/feed/lastVisit";
import type { ArticleItem } from "./FeedItem";

// How often to check for articles that arrive while the page is open.
const CHECK_EVERY_MS = 5 * 60 * 1000;

const NOTHING_NEW = { count: 0, items: [] as ArticleItem[] };

type NewItemsOptions = {
  initialItems: ArticleItem[]; // the newest articles, from the server
  visitCount: number; // articles that arrived since the last visit
  loadedAt: string; // when the server built initialItems
  isListTopVisible: boolean; // the newest articles in the list are on screen
};

// The feeds behind the new articles. The last ones to arrive are the new ones.
function getSources(items: ArticleItem[], count: number) {
  const newItems = [...items]
    .sort((a, b) => b.fetchedAt.localeCompare(a.fetchedAt))
    .slice(0, count);
  return [...new Set(newItems.map((item) => item.source.name))].slice(0, 3);
}

// Finds new articles, and has them ready before the user asks for them.
export function useNewItems({
  initialItems,
  visitCount,
  loadedAt,
  isListTopVisible,
}: NewItemsOptions) {
  const queryClient = useQueryClient();
  // The count from when the page opened. Those articles are already in the list.
  const [unseenCount, setUnseenCount] = useState(visitCount);
  // True from the click until the server's own list includes the new articles.
  const [isShowing, setIsShowing] = useOptimistic(false);

  // This visit becomes the "last visit" that the next count starts from.
  useEffect(() => {
    recordVisit();
  }, []);

  // Articles that arrived after the page loaded. A new loadedAt starts again from none.
  // Hidden tabs wait, and check when the user comes back.
  const { data: arrived } = useQuery({
    queryKey: ["new-items", loadedAt],
    queryFn: () => getNewItems(loadedAt),
    initialData: NOTHING_NEW,
    staleTime: CHECK_EVERY_MS,
    refetchInterval: CHECK_EVERY_MS,
  });

  function showNewItems() {
    setUnseenCount(0);
    if (arrived.count === 0) return;

    // Show the articles we already have, while the server updates the page.
    // If that fails, the pill comes back.
    startTransition(async () => {
      setIsShowing(true);
      try {
        await loadNewItems();
        reloadCachedFeeds(queryClient);
      } catch (error) {
        console.error("Couldn't load the new articles:", error);
      }
    });
  }

  const newestItems = arrived.count > 0 ? arrived.items : initialItems;
  // Articles already in the list need no pill while the reader is looking at them.
  // Articles that aren't in the list yet always count, so none get missed.
  const inListCount = isListTopVisible ? 0 : unseenCount;
  const count = isShowing ? 0 : inListCount + arrived.count;

  return {
    items: isShowing ? newestItems : initialItems,
    count,
    sources: getSources(newestItems, count),
    showNewItems,
  };
}
