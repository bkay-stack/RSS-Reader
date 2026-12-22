import Link from "next/link";
import { getCategoryDot } from "@/lib/getCategoryColor";
import type { SidebarCategory } from "@/components/dashboard/getSidebarData";

// The user's topics, with a link to change them.
export default function ProfileTopics({ topics }: { topics: SidebarCategory[] }) {
  return (
    <section className="space-y-4 rounded-xl border border-border bg-surface p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-text-primary">Your topics</h2>
        <Link
          href="/dashboard/settings/topics"
          className="text-sm font-medium text-accent hover:text-accent-hover">
          Change topics
        </Link>
      </div>

      {topics.length === 0 ? (
        <p className="text-sm text-text-secondary">No topics picked yet.</p>
      ) : (
        <ul className="space-y-3">
          {topics.map((topic) => (
            <li
              key={topic.id}
              className="flex items-center justify-between gap-2 text-sm">
              <span className="flex items-center gap-2 text-text-primary">
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full ${getCategoryDot(topic.name)}`}
                />
                {topic.name}
              </span>
              <span className="text-xs text-text-secondary">
                {topic.feeds.length} feed{topic.feeds.length === 1 ? "" : "s"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
