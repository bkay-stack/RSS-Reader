"use client";

import { startTransition, useOptimistic, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { NEW_STARRED_COUNT_KEY } from "@/components/dashboard/starred/starredCount";
import { setFeedStarred } from "@/lib/topics/setFeedStarred";

type StarButtonProps = {
  feedUrl: string;
  name: string;
  isStarred: boolean; // what the server says
};

// Shows the new state right away, then saves it. If that fails, it goes back.
export default function StarButton({ feedUrl, name, isStarred }: StarButtonProps) {
  const queryClient = useQueryClient();
  const [shown, setShown] = useOptimistic(isStarred);
  const [hasFailed, setHasFailed] = useState(false);

  function toggle() {
    const next = !shown;
    startTransition(async () => {
      setShown(next);
      setHasFailed(false);
      try {
        const { error } = await setFeedStarred(feedUrl, next);
        setHasFailed(error !== null);
        await queryClient.invalidateQueries({ queryKey: NEW_STARRED_COUNT_KEY });
      } catch (error) {
        console.error("Couldn't star the source:", error);
        setHasFailed(true);
      }
    });
  }

  return (
    <>
      {hasFailed && (
        <p role="alert" className="py-2 text-xs text-error">
          Couldn&apos;t save.
        </p>
      )}
      <button
        type="button"
        onClick={toggle}
        aria-pressed={shown}
        aria-label={`Star ${name}`}
        title={shown ? "Remove the star" : "Star this source"}
        className={`shrink-0 cursor-pointer rounded-md p-2 transition-colors pointer-coarse:p-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
          shown ? "text-accent" : "text-text-secondary hover:text-text-primary"
        }`}>
        <Star
          aria-hidden="true"
          className={`h-4 w-4 ${shown ? "fill-current" : ""}`}
        />
      </button>
    </>
  );
}
