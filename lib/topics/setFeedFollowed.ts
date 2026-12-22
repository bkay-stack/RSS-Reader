"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import feedsData from "@/data/sample-feeds.json";
import { createClient } from "@/lib/supabase/server";

type Supabase = Awaited<ReturnType<typeof createClient>>;

// Anyone can call a server action, so check the input first.
const inputSchema = z.object({ feedUrl: z.url(), isFollowed: z.boolean() });

const FAILED = { error: "Couldn't save. Try again." };

// Follow (true) or unfollow (false) one source for the signed-in user.
export async function setFeedFollowed(feedUrl: string, isFollowed: boolean) {
  const input = inputSchema.safeParse({ feedUrl, isFollowed });
  const topic = feedsData.categories.find((category) =>
    category.feeds.some((feed) => feed.feedUrl === feedUrl),
  );
  if (!input.success || !topic) return { error: "Unknown source." };

  const supabase = await createClient();
  // Check the user and find the source at the same time.
  const [
    {
      data: { user },
    },
    { data: feed, error },
  ] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from("feeds").select("id").eq("feed_url", feedUrl).single(),
  ]);
  if (!user) return { error: "You're signed out." };

  if (error) {
    console.error("source lookup failed:", error);
    return FAILED;
  }

  const saved = isFollowed
    ? await follow(supabase, user.id, feed.id, topic.name)
    : await unfollow(supabase, user.id, feed.id);
  if (!saved) return FAILED;

  // The sidebar, feed and digest depend on the sources.
  revalidatePath("/dashboard", "layout");
  return { error: null };
}

// Adds the source under its topic, and creates the topic if it's missing.
async function follow(
  supabase: Supabase,
  userId: string,
  feedId: string,
  topicName: string,
): Promise<boolean> {
  const { data: category, error: categoryError } = await supabase
    .from("categories")
    .upsert(
      { user_id: userId, name: topicName },
      { onConflict: "user_id,name" },
    )
    .select("id")
    .single();

  if (categoryError) {
    console.error("topic upsert failed:", categoryError);
    return false;
  }

  const { error } = await supabase.from("user_feeds").upsert(
    { user_id: userId, feed_id: feedId, category_id: category.id },
    { onConflict: "user_id,feed_id" },
  );

  if (error) console.error("follow failed:", error);
  return !error;
}

// Removes the source, and its topic if that was the last source in it.
async function unfollow(
  supabase: Supabase,
  userId: string,
  feedId: string,
): Promise<boolean> {
  const { data: removed, error } = await supabase
    .from("user_feeds")
    .delete()
    .eq("user_id", userId)
    .eq("feed_id", feedId)
    .select("category_id")
    .maybeSingle();

  if (error) {
    console.error("unfollow failed:", error);
    return false;
  }

  const categoryId = removed?.category_id;
  if (!categoryId) return true;

  const { count, error: countError } = await supabase
    .from("user_feeds")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("category_id", categoryId);

  if (!countError && count === 0) {
    const { error: topicError } = await supabase
      .from("categories")
      .delete()
      .eq("user_id", userId)
      .eq("id", categoryId);
    // Not fatal: the source is already unfollowed.
    if (topicError) console.error("empty topic delete failed:", topicError);
  }
  return true;
}
