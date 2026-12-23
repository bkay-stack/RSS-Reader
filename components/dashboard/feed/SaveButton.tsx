"use client";

import { Bookmark } from "lucide-react";
import { useItemMark } from "./useItemMark";
import { setItemSaved } from "@/lib/feed/readState";
import type { FeedView } from "./feedView";

type SaveButtonProps = {
  itemId: string;
  title: string;
  isSaved: boolean;
  view: FeedView;
};

const alignClasses: Record<FeedView, string> = {
  list: "items-start pt-4 sm:pt-5",
  compact: "items-center",
  card: "items-start pt-4 sm:pt-5",
};

// The bookmark at the end of a row. The icon is small, but the whole side is tappable.
export default function SaveButton({
  itemId,
  title,
  isSaved,
  view,
}: SaveButtonProps) {
  const [shownIsSaved, saveSaved] = useItemMark({
    itemId,
    mark: "isSaved",
    value: isSaved,
    save: setItemSaved,
  });

  return (
    <button
      type="button"
      onClick={() => saveSaved(!shownIsSaved)}
      aria-pressed={shownIsSaved}
      aria-label={`Save ${title}`}
      title={shownIsSaved ? "Remove from Saved" : "Save"}
      className={`group flex shrink-0 cursor-pointer pl-3 pr-3 pointer-coarse:pl-4 pointer-coarse:pr-3 sm:pr-6 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${
        shownIsSaved
          ? "text-accent"
          : "text-text-secondary hover:text-text-primary"
      } ${alignClasses[view]}`}>
      <Bookmark
        size={16}
        aria-hidden="true"
        className={`transition-transform motion-safe:group-active:scale-75 ${
          shownIsSaved ? "fill-current" : ""
        }`}
      />
    </button>
  );
}
