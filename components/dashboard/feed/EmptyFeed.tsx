import Link from "next/link";

// Shown instead of a blank page when the feed has no articles.
export default function EmptyFeed({ hasTopics }: { hasTopics: boolean }) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
      <h2 className="text-lg font-semibold text-text-primary">
        {hasTopics ? "No articles yet" : "Your feed is empty"}
      </h2>
      <p className="max-w-sm text-sm text-text-secondary">
        {hasTopics
          ? "New articles from your topics will show up here. You can also add more topics."
          : "Pick a few topics and we'll fill it with articles you care about."}
      </p>
      <Link
        href="/dashboard/settings/topics"
        className="mt-2 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover">
        {hasTopics ? "Change topics" : "Pick topics"}
      </Link>
    </div>
  );
}
