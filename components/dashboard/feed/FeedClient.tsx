"use client";

import { useOptimistic, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { LoaderCircle } from "lucide-react";

import FeedHeader from "./FeedHeader";
import FeedList from "./FeedList";
import NewItemsPill from "./NewItemsPill";
import { useIsInView } from "./useIsInView";
import { useNewItems } from "./useNewItems";
import type { ArticleItem } from "./FeedItem";
import type { SortOrder } from "./getFeedItems";
import type { FeedView } from "./feedView";

type FeedClientProps = {
  userId: string;
  initialItems: ArticleItem[];
  unreadCount: number;
  lastVisit: string | null; // when the user last opened the feed
  loadedAt: string; // when the server built the list
  emptyState: ReactNode; // shown when there are no articles
  children?: ReactNode;
};

async function fetchFeedItems(sort: SortOrder): Promise<ArticleItem[]> {
  const response = await fetch(`/api/feed-items?sort=${sort}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to load feed items");
  }

  const payload: { items: ArticleItem[] } = await response.json();

  return payload.items;
}

export default function FeedClient({
  userId,
  initialItems,
  unreadCount,
  lastVisit,
  loadedAt,
  emptyState,
  children,
}: FeedClientProps) {
  const [sort, setSort] = useState<SortOrder>("newest");
  // const [sort, setSort] = useState<SortOrder>("newest");
  const [view, setView] = useState<FeedView>("list");

  // Mark all read: show every article as read right away, while the server saves it.
  const [allRead, setAllRead] = useOptimistic(false);

  // Everything above the list. While it's on screen, the reader is at the top.
  const { ref: topRef, isInView: isAtTop } = useIsInView();

  const feed = useNewItems({
    initialItems,
    lastVisit,
    loadedAt,
    isListTopVisible: isAtTop && sort === "newest",
  });

  function showNewItems() {
    setSort("newest");
    return feed.showNewItems();
  }

  // The server page already sends the newest articles, so only "oldest" is fetched here.
  const { data, isFetching, isError } = useQuery({
    queryKey: ["feed-items", userId, sort],
    queryFn: () => fetchFeedItems(sort),
    enabled: sort === "oldest",
    staleTime: 30_000,
    placeholderData: initialItems,
  });

  const loadedItems = sort === "newest" ? feed.items : (data ?? []);
  const items = allRead
    ? loadedItems.map((item) => ({ ...item, isRead: true }))
    : loadedItems;

  return (
    <section className="mx-auto flex w-full flex-1 flex-col">
      <div ref={topRef}>
        <FeedHeader
          unreadCount={unreadCount}
          sort={sort}
          onSortChange={setSort}
          view={view}
          onViewChange={setView}
          onMarkAllRead={() => setAllRead(true)}
          onNewItems={feed.checkAndShow}
        />

        {children}
      </div>

      <NewItemsPill
        items={feed.newItems}
        onShow={showNewItems}
      />

      {/* Always on the page, so screen readers hear it when loading starts. */}
      <div role="status">
        {feed.isLoadingNew && (
          <p className="flex items-center justify-center gap-2 py-4 text-sm text-text-secondary">
            <LoaderCircle
              aria-hidden="true"
              className="h-5 w-5 animate-spin text-accent motion-reduce:animate-none"
            />
            Loading new posts...
          </p>
        )}
      </div>

      {isFetching && (
        <p role="status" className="text-sm text-text-secondary">
          Updating posts...
        </p>
      )}

      {isError && (
        <p role="alert" className="text-sm text-red-500">
          Failed to load posts. Please try again.
        </p>
      )}

      {items.length === 0 ? (
        emptyState
      ) : (
        <FeedList items={items} view={view} />
      )}
    </section>
  );
}
