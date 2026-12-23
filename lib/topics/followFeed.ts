import type { createClient } from "@/lib/supabase/server";

type Supabase = Awaited<ReturnType<typeof createClient>>;

// Adds the source under its topic, and creates the topic if it's missing.
export async function followFeed(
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
