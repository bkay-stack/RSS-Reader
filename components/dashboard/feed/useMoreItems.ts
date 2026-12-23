"use client";

import { useState } from "react";
import {
  skipToken,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { PAGE_SIZE } from "./pageSize";
import type { ArticleItem } from "./FeedItem";

type MoreItemsOptions = {
  listKey: (string | number)[]; // which list this continues; a new list starts over
  firstItems: ArticleItem[];
  loadPage: (offset: number) => Promise<ArticleItem[]>;
};

// "Load more": adds older pages under the first one.
export function useMoreItems({ listKey, firstItems, loadPage }: MoreItemsOptions) {
  const queryClient = useQueryClient();
  const queryKey = [...listKey, "more"];
  const listId = listKey.join();
  const [endedListId, setEndedListId] = useState<string | null>(null);

  // Kept in the cache, so read and saved marks reach it (see feedCache).
  const { data: more = [] } = useQuery<ArticleItem[]>({
    queryKey,
    queryFn: skipToken,
  });

  const { mutate, isPending, isError } = useMutation({
    mutationFn: () => loadPage(firstItems.length + more.length),
    onSuccess: (page) => {
      queryClient.setQueryData<ArticleItem[]>(queryKey, (old = []) => [
        ...old,
        ...page,
      ]);
      if (page.length < PAGE_SIZE) setEndedListId(listId);
    },
  });

  // New articles push older ones down a page, so a page can repeat some.
  const items = [
    ...new Map([...firstItems, ...more].map((item) => [item.id, item])).values(),
  ];

  return {
    items,
    hasMore: firstItems.length >= PAGE_SIZE && endedListId !== listId,
    loadMore: () => mutate(),
    isLoadingMore: isPending,
    isMoreError: isError,
  };
}
