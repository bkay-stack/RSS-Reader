"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

// Anyone can call a server action, so check the input first.
const inputSchema = z.object({ feedUrl: z.url(), isStarred: z.boolean() });

const FAILED = { error: "Couldn't save. Try again." };

// Star (true) or unstar (false) a source the signed-in user follows.
export async function setFeedStarred(feedUrl: string, isStarred: boolean) {
  const input = inputSchema.safeParse({ feedUrl, isStarred });
  if (!input.success) return { error: "Unknown source." };

  const supabase = await createClient();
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
  if (user.is_anonymous) return { error: "Sign up to star sources." };
  if (error) {
    console.error("source lookup failed:", error);
    return FAILED;
  }

  const { error: saveError } = await supabase
    .from("user_feeds")
    .update({ starred_at: isStarred ? new Date().toISOString() : null })
    .eq("user_id", user.id)
    .eq("feed_id", feed.id);
  if (saveError) {
    console.error("star failed:", saveError);
    return FAILED;
  }

  revalidatePath("/dashboard", "layout");
  return { error: null };
}
