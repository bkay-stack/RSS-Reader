"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { formatCount } from "@/lib/formatCount";
import { getNewStarredCount, NEW_STARRED_COUNT_KEY } from "./starredCount";

const CHECK_EVERY_MS = 5 * 60 * 1000;

// The star in the top bar, with the number of starred sources.
// The number turns blue when those sources have new articles.
export default function StarredLink({ count }: { count: number }) {
  const { data: newCount = 0 } = useQuery({
    queryKey: NEW_STARRED_COUNT_KEY,
    queryFn: getNewStarredCount,
    refetchInterval: CHECK_EVERY_MS,
    staleTime: CHECK_EVERY_MS,
    retry: false,
  });

  const hasNew = newCount > 0;
  const label = `Starred sources, ${count}${hasNew ? `, ${newCount} new ${newCount === 1 ? "article" : "articles"}` : ""}`;

  return (
    <Link
      href="/dashboard/starred"
      aria-label={label}
      title={label}
      className="relative rounded-lg p-2 text-text-secondary transition-colors hover:bg-bg-secondary hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
      <Star aria-hidden="true" className="h-5 w-5" />
      {count > 0 && (
        <span
          aria-hidden="true"
          className={`pop-in absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold ${
            hasNew ? "bg-accent text-white" : "bg-text-secondary text-bg-primary"
          }`}>
          {formatCount(count)}
        </span>
      )}
    </Link>
  );
}
