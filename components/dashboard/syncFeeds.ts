import type { RefreshResult } from "@/lib/feed/refreshFeeds";

export const LAST_SYNC_KEY = ["last-sync"];

// Checks the user's sources that nobody checked in the last `minutes`.
// A plain request, not a server action: those wait for each other, so a slow
// check would hold up saving an article.
export async function syncFeeds(minutes: number): Promise<RefreshResult> {
  const response = await fetch(`/api/sync?minutes=${minutes}`, {
    method: "POST",
  });
  return response.json();
}

export async function getLastSync(): Promise<string | null> {
  const response = await fetch("/api/sync", { cache: "no-store" });
  if (!response.ok) throw new Error("Couldn't load the last sync");
  const { lastSync }: { lastSync: string | null } = await response.json();
  return lastSync;
}
