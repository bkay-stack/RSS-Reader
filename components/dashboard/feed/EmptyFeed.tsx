import EmptyState from "@/components/dashboard/EmptyState";

// Shown instead of a blank page when the feed has no articles.
export default function EmptyFeed({ hasTopics }: { hasTopics: boolean }) {
  return hasTopics ? (
    <EmptyState
      title="No articles yet"
      text="New articles from your topics will show up here. You can also add more topics."
      href="/dashboard/settings/topics"
      linkLabel="Change topics"
    />
  ) : (
    <EmptyState
      title="Your feed is empty"
      text="Pick a few topics and we'll fill it with articles you care about."
      href="/dashboard/settings/topics"
      linkLabel="Pick topics"
    />
  );
}
