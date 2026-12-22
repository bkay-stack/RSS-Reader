import Link from "next/link";
import EmptyState from "@/components/dashboard/EmptyState";
import FeedList from "@/components/dashboard/feed/FeedList";
import { getCategoryDot } from "@/lib/getCategoryColor";
import type { DigestRange, DigestTopic } from "./getDigest";

const RANGES: { range: DigestRange; label: string; href: string }[] = [
  { range: "day", label: "Last 24 hours", href: "/dashboard/digest" },
  { range: "week", label: "Last 7 days", href: "/dashboard/digest?range=week" },
];

type DigestProps = { topics: DigestTopic[]; range: DigestRange };

// A short catch-up: a few recent articles from each topic.
export default function Digest({ topics, range }: DigestProps) {
  const items = topics.flatMap((topic) => topic.items);
  const unread = items.filter((item) => !item.isRead).length;

  return (
    <section className="w-full">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 sm:px-6 py-3 sm:py-4">
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-2">
          <h1 className="text-lg sm:text-xl font-semibold text-text-primary">
            Digest
          </h1>
          {items.length > 0 && (
            <span className="text-xs sm:text-sm text-text-secondary">
              {unread > 0 ? `${unread} to read` : "All caught up"}
            </span>
          )}
        </div>

        <nav
          aria-label="Digest period"
          className="flex overflow-hidden rounded-md border border-border divide-x divide-border">
          {RANGES.map(({ range: option, label, href }) => (
            <Link
              key={option}
              href={href}
              aria-current={option === range ? "page" : undefined}
              className={`px-3 py-2 text-sm pointer-coarse:py-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${
                option === range
                  ? "bg-accent-subtle text-accent"
                  : "text-text-secondary hover:text-text-primary"
              }`}>
              {label}
            </Link>
          ))}
        </nav>
      </header>

      {topics.length === 0 ? (
        <EmptyDigest range={range} />
      ) : (
        topics.map((topic) => (
          <section key={topic.id} aria-labelledby={`digest-${topic.id}`}>
            <h2
              id={`digest-${topic.id}`}
              className="flex items-center gap-2 border-b border-border bg-bg-secondary px-3 sm:px-6 py-2 text-sm font-semibold text-text-primary">
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${getCategoryDot(topic.name)}`}
              />
              {topic.name}
            </h2>
            <FeedList items={topic.items} view="list" />
          </section>
        ))
      )}
    </section>
  );
}

// A quiet day points to the week; a quiet week points to more sources.
function EmptyDigest({ range }: { range: DigestRange }) {
  return range === "day" ? (
    <EmptyState
      title="Nothing new in the last 24 hours"
      text="Your sources have been quiet. See what they published this week."
      href="/dashboard/digest?range=week"
      linkLabel="Show last 7 days"
    />
  ) : (
    <EmptyState
      title="Nothing new this week"
      text="Follow more sources to fill your digest."
      href="/dashboard/discover"
      linkLabel="Find sources"
    />
  );
}
