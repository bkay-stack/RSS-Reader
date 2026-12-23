"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Cloud, RefreshCw } from "lucide-react";
import {
  getLastSync,
  LAST_SYNC_KEY,
  syncFeeds,
} from "@/components/dashboard/syncFeeds";
import { formatRelativeTime } from "@/lib/formatRelativeTime";

// When the user's sources were last checked, and a button to check them now.
export default function SyncStatus() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const lastSync = useQuery({ queryKey: LAST_SYNC_KEY, queryFn: getLastSync });
  const sync = useMutation({
    mutationFn: () => syncFeeds(1),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: LAST_SYNC_KEY });
      // New articles change the unread counts in the sidebar.
      if ("newCount" in result && result.newCount > 0) router.refresh();
    },
  });

  function getStatus() {
    if (sync.isPending) return "Checking your sources...";
    if (sync.isError) return "Couldn't sync. Try again.";
    if (sync.data && "error" in sync.data) return sync.data.error;
    if (sync.data) {
      const { newCount } = sync.data;
      if (newCount === 0) return "You're up to date";
      return `${newCount} new article${newCount === 1 ? "" : "s"}`;
    }
    if (lastSync.isPending) return "Loading...";
    if (lastSync.isError) return "Couldn't load the last sync";
    return lastSync.data
      ? `Last checked ${formatRelativeTime(lastSync.data)}`
      : "Not checked yet";
  }

  return (
    <section className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-subtle text-accent">
          <Cloud className="h-5 w-5" />
        </div>

        <div>
          <h2 className="text-sm font-semibold text-text-primary">Feed sync</h2>
          <p role="status" className="text-xs text-text-secondary">
            {getStatus()}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => sync.mutate()}
        disabled={sync.isPending}
        className="flex cursor-pointer items-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:bg-accent-hover hover:shadow-md active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-60">
        <RefreshCw
          className={`h-3.5 w-3.5 ${sync.isPending ? "animate-spin" : ""}`}
        />
        {sync.isPending ? "Syncing..." : "Sync"}
      </button>
    </section>
  );
}
