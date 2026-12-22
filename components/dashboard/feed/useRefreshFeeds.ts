"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { reloadCachedFeeds } from "./feedCache";
import { refreshFeeds, type RefreshResult } from "@/lib/feed/refreshFeeds";

export function useRefreshFeeds() {
  const router = useRouter();
  const queryClient = useQueryClient();

  function handleSuccess(result: RefreshResult) {
    if ("error" in result) return;
    if (result.newCount === 0) return;
    router.refresh();
    reloadCachedFeeds(queryClient);
  }

  return useMutation({
    mutationFn: refreshFeeds,
    onSuccess: handleSuccess,
  });
}
