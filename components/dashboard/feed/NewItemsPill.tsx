"use client";

import type { MouseEvent } from "react";
import { flushSync } from "react-dom";
import { ArrowUp } from "lucide-react";
import SourceIcon from "@/components/dashboard/SourceIcon";
import type { ArticleItem } from "./FeedItem";

type NewItemsPillProps = {
  items: ArticleItem[]; // the new articles
  onShow: () => Promise<void>; // loads the new articles and puts them on the page
};

// Floats over the feed when there are new articles. Click to jump to them.
export default function NewItemsPill({ items, onShow }: NewItemsPillProps) {
  const count = items.length;
  // Up to three of the feeds they came from.
  const sources = [...new Set(items.map((item) => item.source.name))].slice(0, 3);

  async function handleClick(e: MouseEvent) {
    const main = e.currentTarget.closest("main");

    // Show the spinner now, so it's there to scroll to.
    const loading = flushSync(onShow);

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    main?.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });

    await loading;
    // The pill had the focus and is gone. If the user hasn't moved on, focus the
    // first new article.
    if (document.activeElement === document.body) {
      main
        ?.querySelector<HTMLElement>("article a")
        ?.focus({ preventScroll: true });
    }
  }

  return (
    // Always on the page, so screen readers hear the pill when it appears.
    // No height, so the list doesn't move.
    <div
      role="status"
      className="@container pointer-events-none sticky top-0 z-10 flex h-0 items-start justify-center">
      {/* Small on phones, a little bigger from sm: up.
          On touch screens, before: adds invisible space around it to tap. */}
      {count > 0 && (
        <button
          type="button"
          onClick={handleClick}
          className="pointer-events-auto relative mx-3 mt-2 flex min-h-8 items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-white shadow-lg sm:mt-3 sm:min-h-9 sm:gap-2 sm:px-4 sm:text-sm pointer-coarse:before:absolute pointer-coarse:before:-inset-x-1 pointer-coarse:before:-inset-y-1.5 sm:pointer-coarse:before:-inset-y-1 transition duration-300 ease-out hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent starting:-translate-y-4 starting:opacity-0 motion-reduce:transition-none">
          <ArrowUp aria-hidden="true" className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
          {/* The icons need room, so very narrow screens leave them out. */}
          <span className="hidden shrink-0 -space-x-1.5 @3xs:flex">
            {sources.map((name) => (
              <SourceIcon
                key={name}
                name={name}
                className="h-5 w-5 rounded-full border-2 border-accent text-[9px] sm:h-6 sm:w-6 sm:text-[10px]"
              />
            ))}
          </span>
          {count} new article{count !== 1 ? "s" : ""}
        </button>
      )}
    </div>
  );
}
