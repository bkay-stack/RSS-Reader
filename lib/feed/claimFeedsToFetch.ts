import type { SupabaseClient } from "@supabase/supabase-js";

// Picks the feeds nobody refreshed in the last `cooldownMinutes`, and marks them as refreshed now.
// It's one database step, so many clicks at once still fetch each feed only once.
// Needs the admin client: users can't change the feeds table.
export async function claimFeedsToFetch(
  admin: SupabaseClient,
  feedIds: string[],
  cooldownMinutes = 1,
): Promise<string[]> {
  const now = Date.now();
  const cutoff = new Date(now - cooldownMinutes * 60_000).toISOString();

  const { data, error } = await admin
    .from("feeds")
    .update({ last_fetched_at: new Date(now).toISOString() })
    .in("id", feedIds)
    .or(`last_fetched_at.is.null,last_fetched_at.lt."${cutoff}"`)
    .select("id");

  if (error) throw new Error(`could not claim feeds: ${error.message}`);
  return data.map((feed) => feed.id);
}
