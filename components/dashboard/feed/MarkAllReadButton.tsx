"use client";

import { useState, useTransition } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { setCachedMarks } from "./feedCache";
import { getScopeKey } from "./feedScope";
import { markAllRead, type ReadScope } from "@/lib/feed/readState";

type MarkAllReadButtonProps = {
  unreadCount: number;
  scope?: ReadScope; // one topic or source; leave out for "everything"
  onMarkAllRead?: () => void; // runs right away, before the save finishes
};

export default function MarkAllReadButton({
  unreadCount,
  scope = {},
  onMarkAllRead,
}: MarkAllReadButtonProps) {
  const queryClient = useQueryClient();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState("");

  function handleClick() {
    // Bulk action, so ask first.
    if (!window.confirm(`Mark all ${unreadCount} items as read?`)) return;

    setStatus("");
    startTransition(async () => {
      onMarkAllRead?.();
      try {
        const result = await markAllRead(true, scope);
        setError(result.error);
        if (result.error) return;
        const scopeKey = getScopeKey(scope);
        setCachedMarks(
          queryClient,
          { isRead: true },
          // One topic or source: the other lists load again when they're opened.
          scopeKey === "all" ? {} : { scopeKey },
        );
        // Screen readers hear that it worked.
        setStatus("All items marked as read.");
      } catch {
        setError("Couldn't update. Try again.");
      }
    });
  }

  return (
    <>
      <span role="status" className="sr-only">
        {status}
      </span>
      {error && (
        <span role="alert" className="text-xs text-error">
          {error}
        </span>
      )}
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending || unreadCount === 0}
        className="rounded-md border border-border bg-surface px-3 py-2 text-xs sm:text-sm font-medium whitespace-nowrap disabled:cursor-not-allowed">
        {isPending ? "Marking…" : "Mark all read"}
      </button>
    </>
  );
}
