import type { User } from "@supabase/supabase-js";
import feedsData from "@/data/sample-feeds.json";
import type { createClient } from "@/lib/supabase/server";

type Supabase = Awaited<ReturnType<typeof createClient>>;

type SaveTopicsOptions = {
  // false when we picked the topics for them (guests).
  chosenByUser: boolean;
};

// Makes the user's topics match the list: adds the picked ones, removes the rest.
// Topics they already follow keep their sources as they are (see Discover).
// Returns the topics that couldn't be saved.
export async function saveTopics(
  supabase: Supabase,
  user: User,
  topicNames: string[],
  { chosenByUser }: SaveTopicsOptions,
): Promise<{ failed: string[] }> {
  const picked = feedsData.categories.filter((c) => topicNames.includes(c.name));
  const unpicked = feedsData.categories
    .filter((c) => !topicNames.includes(c.name))
    .map((c) => c.name);

  const [categoriesResult, feedsResult, currentResult] = await Promise.all([
    supabase
      .from("categories")
      .upsert(
        picked.map((c) => ({ user_id: user.id, name: c.name })),
        { onConflict: "user_id,name" },
      )
      .select("id, name"),
    supabase
      .from("feeds")
      .select("id, feed_url")
      .in(
        "feed_url",
        picked.flatMap((c) => c.feeds.map((f) => f.feedUrl)),
      ),
    supabase
      .from("categories")
      .select("name, user_feeds ( id )")
      .eq("user_id", user.id),
  ]);

  if (categoriesResult.error || feedsResult.error || currentResult.error) {
    console.error(
      "topics setup failed:",
      categoriesResult.error,
      feedsResult.error,
      currentResult.error,
    );
    return { failed: topicNames };
  }

  const categoryIds = new Map(
    categoriesResult.data.map((c) => [c.name, c.id]),
  );
  const feedIds = new Map(feedsResult.data.map((f) => [f.feed_url, f.id]));

  const failed = picked
    .filter((c) => !categoryIds.has(c.name))
    .map((c) => c.name);

  // A topic with no sources counts as new, so a save that failed halfway can be retried.
  const alreadyFollowed = new Set(
    currentResult.data
      .filter((c) => c.user_feeds.length > 0)
      .map((c) => c.name),
  );
  const added = picked.filter((c) => !alreadyFollowed.has(c.name));

  const userFeedRows = added.flatMap((c) =>
    c.feeds.flatMap((feed) => {
      const categoryId = categoryIds.get(c.name);
      const feedId = feedIds.get(feed.feedUrl);
      if (!categoryId || !feedId) return [];
      return [{ user_id: user.id, feed_id: feedId, category_id: categoryId }];
    }),
  );

  // Nothing to add when they only removed topics.
  if (userFeedRows.length > 0) {
    const { error: userFeedsError } = await supabase
      .from("user_feeds")
      .upsert(userFeedRows, { onConflict: "user_id,feed_id" });

    if (userFeedsError) {
      console.error("user_feeds upsert failed:", userFeedsError);
      return { failed: topicNames };
    }
  }

  const removed = await removeTopics(supabase, user.id, unpicked);
  if (!removed) return { failed: unpicked };

  if (chosenByUser) {
    const { error } = await supabase.from("user_preferences").upsert({
      user_id: user.id,
      onboarding_completed_at: new Date().toISOString(),
    });
    // Not fatal: the feeds are already set up.
    if (error) console.error("user_preferences upsert failed:", error);
  }

  return { failed };
}

// Unfollows the feeds in these topics, then deletes the topics.
async function removeTopics(
  supabase: Supabase,
  userId: string,
  names: string[],
): Promise<boolean> {
  if (names.length === 0) return true;

  const { data, error } = await supabase
    .from("categories")
    .select("id")
    .eq("user_id", userId)
    .in("name", names);

  if (error) {
    console.error("topics lookup failed:", error);
    return false;
  }
  if (data.length === 0) return true;

  const ids = data.map((c) => c.id);

  // Feeds first: deleting the topic alone would leave them followed.
  const { error: feedsError } = await supabase
    .from("user_feeds")
    .delete()
    .eq("user_id", userId)
    .in("category_id", ids);

  if (feedsError) {
    console.error("unfollow failed:", feedsError);
    return false;
  }

  const { error: categoriesError } = await supabase
    .from("categories")
    .delete()
    .eq("user_id", userId)
    .in("id", ids);

  if (categoriesError) {
    console.error("topics delete failed:", categoriesError);
    return false;
  }
  return true;
}
