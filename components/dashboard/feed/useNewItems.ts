"use client";

import { startTransition, useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { skipToken, useQuery, useQueryClient } from "@tanstack/react-query";
import { feedListKey, reloadCachedFeeds } from "./feedCache";
import { getScopeKey } from "./feedScope";
import { getNewItems, loadNewItems, recordVisit } from "@/lib/feed/lastVisit";
import type { ReadScope } from "@/lib/feed/readState";
import type { ArticleItem } from "./FeedItem";

// How often to check for articles that arrive while the page is open.
const CHECK_EVERY_MS = 5 * 60 * 1000;

// The smooth scroll up takes most of a second. Keep the spinner until after it,
// or fast connections would never see it.
const MIN_LOADING_MS = 1000;
// On a bad connection, stop waiting and show the articles we already have.
const MAX_LOADING_MS = 8000;

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

type NewItemsOptions = {
  scope: ReadScope; // one topic, one source, or everything
  initialItems: ArticleItem[]; // the newest articles, from the server
  lastVisit: string | null; // when the user last opened the feed
  loadedAt: string; // when the server built initialItems
  isListTopVisible: boolean; // the newest articles in the list are on screen
};

// Finds new articles, and holds them back until the user asks for them.
export function useNewItems({
  scope,
  initialItems,
  lastVisit,
  loadedAt,
  isListTopVisible,
}: NewItemsOptions) {
  const queryClient = useQueryClient();
  const scopeKey = getScopeKey(scope);
  // The list on screen. Only the user changes it, by asking for new articles.
  const [shown, setShown] = useState<{ key: string | number; items: ArticleItem[] }>(
    { key: loadedAt, items: initialItems },
  );
  // Articles after this are new to the user. Null once they've asked to see them.
  const [newSince, setNewSince] = useState(lastVisit);
  // The pill was clicked, and its articles are on the way.
  const [isLoadingNew, setIsLoadingNew] = useState(false);

  // This visit becomes the "last visit" for the next one.
  useEffect(() => {
    recordVisit();
  }, []);

  // Articles that arrived after the server built its list, or an empty list.
  // Hidden tabs wait, and check when the user comes back.
  const { data: arrived, refetch: checkNow } = useQuery({
    queryKey: ["new-items", scopeKey, loadedAt],
    queryFn: () => getNewItems(loadedAt, scope),
    initialData: [],
    staleTime: CHECK_EVERY_MS,
    refetchInterval: CHECK_EVERY_MS,
  });

  // Kept in the cache too, so read and saved marks reach it (see feedCache).
  const listKey = feedListKey(scopeKey, "shown", shown.key);
  const { data: shownItems = shown.items } = useQuery({
    queryKey: listKey,
    queryFn: skipToken,
    initialData: shown.items,
  });

  const latestItems = arrived.length > 0 ? arrived : initialItems;

  // Same articles as before, with the server's latest marks.
  const latestById = new Map(latestItems.map((item) => [item.id, item]));
  const items = shownItems.map((item) => latestById.get(item.id) ?? item);

  // What the pill counts: articles held back, plus new ones further up the list.
  const shownIds = new Set(shownItems.map((item) => item.id));
  const heldBack = latestItems.filter((item) => !shownIds.has(item.id));
  const newInList =
    newSince && !isListTopVisible
      ? items.filter((item) => item.fetchedAt > newSince)
      : [];

  function show(nextItems: ArticleItem[]) {
    setShown({ key: Date.now(), items: nextItems });
    setNewSince(null);

    // The articles are on screen. Now the server updates the visit and the counts.
    startTransition(async () => {
      try {
        await loadNewItems();
        reloadCachedFeeds(queryClient);
      } catch (error) {
        console.error("Couldn't update the feed:", error);
      }
    });
  }

  // The refresh button's way in: look for new articles, then show them.
  async function checkAndShow() {
    const { data } = await checkNow();
    show(data && data.length > 0 ? data : latestItems);
  }

  // The pill's way in: the same, with a spinner while it loads.
  async function showNewItems() {
    setIsLoadingNew(true);
    const [result] = await Promise.all([
      Promise.race([checkNow(), wait(MAX_LOADING_MS)]),
      wait(MIN_LOADING_MS),
    ]);
    const found = result?.data ?? [];

    // Update the page now, so the pill can focus the first new article.
    flushSync(() => {
      setIsLoadingNew(false);
      show(found.length > 0 ? found : latestItems);
    });
  }

  return {
    items,
    listKey,
    // No pill while its articles are loading.
    newItems: isLoadingNew ? [] : [...heldBack, ...newInList],
    isLoadingNew,
    showNewItems,
    checkAndShow,
  };
}
