"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { formatCount } from "@/lib/formatCount";
import { getStarredCount, STARRED_COUNT_KEY } from "./starredCount";

const CHECK_EVERY_MS = 5 * 60 * 1000;

// The star in the top bar, with a badge when starred sources have new articles.
export default function StarredLink() {
  const { data: count = 0 } = useQuery({
    queryKey: STARRED_COUNT_KEY,
    queryFn: getStarredCount,
    refetchInterval: CHECK_EVERY_MS,
    staleTime: CHECK_EVERY_MS,
    retry: false,
  });

  return (
    <Link
      href="/dashboard/starred"
      aria-label={count > 0 ? `Starred sources, ${count} new` : "Starred sources"}
      title="Starred sources"
      className="relative rounded-lg p-2 text-text-secondary transition-colors hover:bg-bg-secondary hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
      <Star aria-hidden="true" className="h-5 w-5" />
      {count > 0 && (
        <span
          aria-hidden="true"
          className="pop-in absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold text-white">
          {formatCount(count)}
        </span>
      )}
    </Link>
  );
}
