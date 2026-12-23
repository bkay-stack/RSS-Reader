"use client";

import type { ReactNode } from "react";

import FeedList from "./FeedList";
import FeedViewToggle from "./FeedViewToggle";
import type { ArticleItem } from "./FeedItem";
import { useSettings } from "@/components/shared/SettingsProvider";

type ArticlesPageProps = {
  title: string;
  summary: string; // short text next to the title, like "3 found"
  items: ArticleItem[];
  emptyState?: ReactNode; // shown when there are no articles
};

// A titled list of articles with the view toggle. Used by Search and Saved.
export default function ArticlesPage({
  title,
  summary,
  items,
  emptyState,
}: ArticlesPageProps) {
  const { settings, updateSettings } = useSettings();
  const { view } = settings;

  return (
    <section className="w-full">
      <header className="flex items-center justify-between w-full border-b border-border px-3 sm:px-6 py-3 sm:py-4">
        <div className="flex items-baseline gap-2 min-w-0">
          <h1 className="text-lg sm:text-xl font-semibold text-text-primary">
            {title}
          </h1>

          <span className="text-xs sm:text-sm text-text-secondary">
            {summary}
          </span>
        </div>

        <FeedViewToggle view={view} onViewChange={(next) => updateSettings({ view: next })} />
      </header>

      {items.length === 0 ? emptyState : <FeedList items={items} view={view} />}
    </section>
  );
}
