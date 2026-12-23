import EmptyState from "@/components/dashboard/EmptyState";

type EmptyFeedProps = { hasTopics: boolean; isGuest: boolean };

// Shown instead of a blank page when the feed has no articles.
export default function EmptyFeed({ hasTopics, isGuest }: EmptyFeedProps) {
  // Guests can't open the topics page in Settings, but they can follow sources.
  if (isGuest) {
    return (
      <EmptyState
        title={hasTopics ? "No articles yet" : "Your feed is empty"}
        text="Follow a few sources, and their articles will show up here."
        href="/dashboard/discover"
        linkLabel="Choose sources"
      />
    );
  }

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
