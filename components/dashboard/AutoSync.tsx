"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSettings } from "@/components/shared/SettingsProvider";
import { NEW_STARRED_COUNT_KEY } from "./starred/starredCount";
import { LAST_SYNC_KEY, syncFeeds } from "./syncFeeds";

// While the app is open, checks the sources every so often (picked in Settings).
// Sources somebody checked recently are skipped, so opening the app stays cheap.
export default function AutoSync() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isFirstCheck = useRef(true);
  const { syncMinutes } = useSettings().settings;
  const everyMs = syncMinutes * 60_000;

  async function sync() {
    const result = await syncFeeds(syncMinutes);
    const hasNew = "newCount" in result && result.newCount > 0;

    // Update the unread counts in the sidebar, which stays as it is when the user
    // changes page. Later checks always do, as another tab or the scheduled job may
    // have found articles too. The open feed still holds new ones behind its pill.
    if (hasNew || !isFirstCheck.current) router.refresh();
    isFirstCheck.current = false;

    if (hasNew) {
      // The feed looks for new articles, and shows them in its pill.
      queryClient.invalidateQueries({ queryKey: ["new-items"] });
      queryClient.invalidateQueries({ queryKey: NEW_STARRED_COUNT_KEY });
    }
    queryClient.invalidateQueries({ queryKey: LAST_SYNC_KEY });
    return result;
  }

  // Hidden tabs wait, and check when the user comes back.
  useQuery({
    queryKey: ["auto-sync", syncMinutes],
    queryFn: sync,
    enabled: syncMinutes > 0,
    refetchInterval: everyMs,
    staleTime: everyMs,
    retry: false,
  });

  return null;
}
