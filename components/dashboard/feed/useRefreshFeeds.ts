"use client";

import { useMutation } from "@tanstack/react-query";
import { refreshFeeds, type RefreshResult } from "@/lib/feed/refreshFeeds";

// onNewItems runs when the refresh found new articles.
export function useRefreshFeeds(onNewItems: () => Promise<void>) {
  async function handleSuccess(result: RefreshResult) {
    if ("error" in result) return;
    if (result.newCount === 0) return;
    await onNewItems();
  }

  return useMutation({
    mutationFn: () => refreshFeeds(),
    onSuccess: handleSuccess,
  });
}
