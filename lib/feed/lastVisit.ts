"use server";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getFeedItems } from "@/components/dashboard/feed/getFeedItems";
import type { ReadScope } from "@/lib/feed/readState";
import { readScope } from "@/components/dashboard/feed/feedScope";
import { z } from "zod";

// The pill's click: count this as a visit, then redraw the page with the new articles.
export async function loadNewItems() {
  await recordVisit();
  refresh();
}

// The pill's check while the page is open: if anything arrived after `since`, the
// latest list, so it's ready before the click. If not, an empty list.
// Your security rules already limit feed_items to the user's own feeds.
// The scope limits it to one topic or source.
export async function getNewItems(since: string, scopeInput: ReadScope = {}) {
  z.iso.datetime().parse(since);
  const scope = readScope({
    feed: scopeInput.feedId,
    category: scopeInput.categoryId,
  });

  const supabase = await createClient();
  let query = supabase
    .from("feed_items")
    .select("id, feeds!inner ( user_feeds!inner ( category_id ) )", {
      count: "exact",
      head: true,
    })
    .gt("fetched_at", since);
  if (scope.feedId) query = query.eq("feed_id", scope.feedId);
  if (scope.categoryId) {
    query = query.eq("feeds.user_feeds.category_id", scope.categoryId);
  }
  const { count, error } = await query;

  if (error) throw new Error(`new items check failed: ${error.message}`);
  return count ? getFeedItems(supabase, "newest", { scope }) : [];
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
