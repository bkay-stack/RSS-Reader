"use client";

import SaveButton from "./SaveButton";
import { useItemMark } from "./useItemMark";
import { setItemRead } from "@/lib/feed/readState";
import { useIsGuest } from "@/components/shared/GuestProvider";
import { useSettings } from "@/components/shared/SettingsProvider";
import type { FeedView } from "./feedView";

type FeedItemRowProps = {
  itemId: string;
  title: string;
  url: string;
  isRead: boolean;
  isSaved: boolean;
  view: FeedView;
  children: React.ReactNode;
};

// One entry per view, so each layout's look lives in one place.
const articleClasses: Record<FeedView, string> = {
  list: "flex border-b border-border hover:bg-bg-secondary transition-colors",
  compact:
    "flex border-b border-border hover:bg-bg-secondary transition-colors",
  card: "flex min-w-0 rounded-lg border border-border hover:bg-bg-secondary transition motion-safe:hover:-translate-y-0.5 hover:shadow-md",
};

const dotClasses: Record<FeedView, string> = {
  list: "items-start pt-5 sm:pt-6",
  compact: "items-center",
  card: "items-start pt-5 sm:pt-6",
};

const linkClasses: Record<FeedView, string> = {
  list: "items-start gap-2 sm:gap-3 py-3 sm:py-4",
  compact: "items-center gap-2 sm:gap-3 py-2 sm:py-2.5",
  card: "items-start gap-2 sm:gap-3 py-3 sm:py-4",
};

// Wraps a feed item: the read/unread dot, the link, and the save button (not for guests). The content comes in as children.
export default function FeedItemRow({
  itemId,
  title,
  url,
  isRead,
  isSaved,
  view,
  children,
}: FeedItemRowProps) {
  const { settings } = useSettings();
  const isGuest = useIsGuest();
  const [shownIsRead, saveRead] = useItemMark({
    itemId,
    mark: "isRead",
    value: isRead,
    save: setItemRead,
  });

  // Opening the article (click or middle-click) marks it read.
  function handleOpen(e: React.MouseEvent) {
    if (e.button > 1) return; // ignore right-click
    if (shownIsRead) return;
    saveRead(true);
    // In this tab, the page closes before that save finishes, so send one that survives.
    if (!settings.openInNewTab) {
      navigator.sendBeacon("/api/read", JSON.stringify({ itemIds: [itemId] }));
    }
  }

  const toggleLabel = shownIsRead ? "Mark as unread" : "Mark as read";

  return (
    <article data-item-id={itemId} className={articleClasses[view]}>
      {/* Zone 1: the dot is a button that flips read/unread.
          On phones, before: adds invisible space beside it to tap. */}
      <button
        type="button"
        onClick={() => saveRead(!shownIsRead)}
        aria-label={toggleLabel}
        title={toggleLabel}
        className={`group relative flex shrink-0 max-sm:pointer-coarse:before:absolute max-sm:pointer-coarse:before:inset-y-0 max-sm:pointer-coarse:before:left-0 max-sm:pointer-coarse:before:-right-4 pl-3 pr-2 sm:pl-6 sm:pr-3 focus-visible:outline-2 focus-visible:outline-accent ${dotClasses[view]}`}>
        <span
          className={`block w-2 h-2 rounded-full ${
            shownIsRead
              ? "border border-text-tertiary opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
              : "bg-accent"
          }`}
        />
      </button>

      {/* Zones 2 + 3: the link, very slightly dimmed once read */}
      <a
        href={url}
        target={settings.openInNewTab ? "_blank" : undefined}
        rel="noopener noreferrer"
        onClick={handleOpen}
        onAuxClick={handleOpen}
        className={`flex flex-1 min-w-0 ${isGuest ? "pr-3 sm:pr-6" : ""} ${linkClasses[view]} ${
          shownIsRead ? "opacity-90" : ""
        }`}>
        {children}
      </a>

      {!isGuest && (
        <SaveButton itemId={itemId} title={title} isSaved={isSaved} view={view} />
      )}
    </article>
  );
}
