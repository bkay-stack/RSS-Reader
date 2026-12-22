"use client";

import { startTransition, useOptimistic, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { reloadCachedFeeds } from "@/components/dashboard/feed/feedCache";
import { setFeedFollowed } from "@/lib/topics/setFeedFollowed";

type FollowButtonProps = {
  feedUrl: string;
  name: string;
  isFollowed: boolean; // what the server says
};

// Shows the new state right away, then saves it. If that fails, it goes back.
export default function FollowButton({
  feedUrl,
  name,
  isFollowed,
}: FollowButtonProps) {
  const queryClient = useQueryClient();
  const [shown, setShown] = useOptimistic(isFollowed);
  const [error, setError] = useState<string | null>(null);

  function toggle() {
    const next = !shown;
    startTransition(async () => {
      setShown(next);
      setError(null);
      try {
        const result = await setFeedFollowed(feedUrl, next);
        setError(result.error);
        if (!result.error) await reloadCachedFeeds(queryClient);
      } catch (cause) {
        console.error("Couldn't change the source:", cause);
        setError("Couldn't save. Try again.");
      }
    });
  }

  return (
    <div className="flex shrink-0 flex-col items-end gap-1">
      <button
        type="button"
        onClick={toggle}
        aria-label={`${shown ? "Following" : "Follow"} ${name}`}
        title={shown ? `Unfollow ${name}` : undefined}
        className={`cursor-pointer rounded-md border px-3 py-1.5 text-sm font-medium transition-colors pointer-coarse:py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
          shown
            ? "border-border text-text-secondary hover:text-text-primary"
            : "border-accent bg-accent text-white hover:bg-accent-hover"
        }`}>
        {shown ? "Following" : "Follow"}
      </button>

      {error && (
        <p role="alert" className="text-xs text-error">
          {error}
        </p>
      )}
    </div>
  );
}
