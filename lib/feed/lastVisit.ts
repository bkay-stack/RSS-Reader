"use server";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getFeedItems } from "@/components/dashboard/feed/getFeedItems";
import { z } from "zod";

// The pill's click: count this as a visit, then redraw the page with the new articles.
export async function loadNewItems() {
  await recordVisit();
  refresh();
}

// The pill's check while the page is open: how many articles arrived after `since`,
// and the latest list, so it's ready before the click.
// Your security rules already limit feed_items to the user's own feeds.
export async function getNewItems(since: string) {
  z.iso.datetime().parse(since);

  const supabase = await createClient();
  const { count, error } = await supabase
    .from("feed_items")
    .select("id", { count: "exact", head: true })
    .gt("fetched_at", since);

  if (error) throw new Error(`new items check failed: ${error.message}`);
  if (!count) return { count: 0, items: [] };

  return { count, items: await getFeedItems(supabase) };
}

// Save "now" as the user's last visit; the next visit counts new items from here.
export async function recordVisit() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { error } = await supabase
    .from("user_preferences")
    .upsert(
      { user_id: user.id, last_visited_at: new Date().toISOString() },
      { onConflict: "user_id" },
    );

  if (error) console.error("recordVisit failed:", error);
}
