"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSettings } from "@/components/shared/SettingsProvider";
import { STARRED_COUNT_KEY } from "./starred/starredCount";
import { LAST_SYNC_KEY, syncFeeds } from "./syncFeeds";

// While the app is open, checks the sources every so often (picked in Settings).
// Sources somebody checked recently are skipped, so opening the app stays cheap.
export default function AutoSync() {
  const queryClient = useQueryClient();
  const { syncMinutes } = useSettings().settings;
  const everyMs = syncMinutes * 60_000;

  async function sync() {
    const result = await syncFeeds(syncMinutes);
    if ("newCount" in result && result.newCount > 0) {
      // The feed looks for new articles, and shows them in its pill.
      queryClient.invalidateQueries({ queryKey: ["new-items"] });
      queryClient.invalidateQueries({ queryKey: STARRED_COUNT_KEY });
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
