"use client";

import { useOptimistic, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { LoaderCircle } from "lucide-react";

import FeedHeader from "./FeedHeader";
import FeedList from "./FeedList";
import LoadMoreButton from "./LoadMoreButton";
import NewItemsPill from "./NewItemsPill";
import { feedListKey } from "./feedCache";
import { getScopeKey } from "./feedScope";
import { fetchFeedItems } from "./fetchFeedItems";
import { useIsInView } from "./useIsInView";
import { useMoreItems } from "./useMoreItems";
import { useNewItems } from "./useNewItems";
import { useReadOnScroll } from "./useReadOnScroll";
import { useSettings } from "@/components/shared/SettingsProvider";
import type { ReadScope } from "@/lib/feed/readState";
import type { ArticleItem } from "./FeedItem";
import type { SortOrder } from "./getFeedItems";

type FeedClientProps = {
  userId: string;
  title: string;
  scope: ReadScope; // one topic, one source, or everything
  initialItems: ArticleItem[];
  unreadCount: number;
  lastVisit: string | null; // when the user last opened the feed
  loadedAt: string; // when the server built the list
  emptyState: ReactNode; // shown when there are no articles
  children?: ReactNode;
};

export default function FeedClient({
  userId,
  title,
  scope,
  initialItems,
  unreadCount,
  lastVisit,
  loadedAt,
  emptyState,
  children,
}: FeedClientProps) {
  const [sort, setSort] = useState<SortOrder>("newest");
  const { settings, updateSettings } = useSettings();
  const { view } = settings;

  // Mark all read: show every article as read right away, while the server saves it.
  const [allRead, setAllRead] = useOptimistic(false);

  // Everything above the list. While it's on screen, the reader is at the top.
  const { ref: topRef, isInView: isAtTop } = useIsInView();

  const feed = useNewItems({
    scope,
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
  const oldestKey = feedListKey(getScopeKey(scope), userId, "oldest");
  const { data, isFetching, isError } = useQuery({
    queryKey: oldestKey,
    queryFn: () => fetchFeedItems({ sort: "oldest", scope }),
    enabled: sort === "oldest",
    staleTime: 30_000,
    placeholderData: initialItems,
  });

  const { items: loadedItems, ...more } = useMoreItems({
    listKey: sort === "newest" ? feed.listKey : oldestKey,
    firstItems: sort === "newest" ? feed.items : (data ?? []),
    loadPage: (offset) => fetchFeedItems({ sort, scope, offset }),
  });
  const items = allRead
    ? loadedItems.map((item) => ({ ...item, isRead: true }))
    : loadedItems;

  const listRef = useReadOnScroll(items, settings.readOnScroll);

  return (
    <section className="mx-auto flex w-full flex-1 flex-col">
      <div ref={topRef}>
        <FeedHeader
          title={title}
          scope={scope}
          unreadCount={unreadCount}
          sort={sort}
          onSortChange={setSort}
          view={view}
          onViewChange={(next) => updateSettings({ view: next })}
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
        <div ref={listRef}>
          <FeedList items={items} view={view} />
          {more.hasMore && (
            <LoadMoreButton
              onClick={more.loadMore}
              isLoading={more.isLoadingMore}
              isError={more.isMoreError}
            />
          )}
        </div>
      )}
    </section>
  );
}
