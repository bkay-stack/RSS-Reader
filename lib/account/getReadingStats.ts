import type { createClient } from "@/lib/supabase/server";

type Supabase = Awaited<ReturnType<typeof createClient>>;

// null means that number couldn't be loaded.
export type ReadingStats = {
  readLast7Days: number | null;
  readLast30Days: number | null;
  feedCount: number | null;
};

const DAY_MS = 24 * 60 * 60 * 1000;

async function countReadSince(supabase: Supabase, userId: string, days: number) {
  const since = new Date(Date.now() - days * DAY_MS).toISOString();
  const { count, error } = await supabase
    .from("user_item_state")
    .select("item_id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("is_read", true)
    .gte("read_at", since);

  if (error) console.error("read count failed:", error);
  return error ? null : count;
}

async function countFeeds(supabase: Supabase, userId: string) {
  const { count, error } = await supabase
    .from("user_feeds")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);

  if (error) console.error("feed count failed:", error);
  return error ? null : count;
}

// The numbers on the profile page.
export async function getReadingStats(
  supabase: Supabase,
  userId: string,
): Promise<ReadingStats> {
  const [readLast7Days, readLast30Days, feedCount] = await Promise.all([
    countReadSince(supabase, userId, 7),
    countReadSince(supabase, userId, 30),
    countFeeds(supabase, userId),
  ]);
  return { readLast7Days, readLast30Days, feedCount };
}
