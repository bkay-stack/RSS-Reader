import { createClient } from "@supabase/supabase-js";
import { claimFeedsToFetch } from "../lib/feed/claimFeedsToFetch";
import { fetchAllFeeds } from "../lib/feed/fetchAllFeeds";
import { getFeedIdsToUpdate } from "../lib/feed/getFeedIdsToUpdate";
import { storeFeedItems } from "../lib/feed/storeFeedItems";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

async function run() {
  console.log("fetching feeds...");
  // Also records when each feed was checked, which Settings shows.
  const feedIds = await claimFeedsToFetch(
    supabase,
    await getFeedIdsToUpdate(supabase),
  );
  if (feedIds.length === 0) {
    console.log("every feed was just refreshed");
    return;
  }
  const results = await fetchAllFeeds(supabase, feedIds);

  const totalItems = results.reduce((sum, r) => sum + r.items.length, 0);
  console.log(`fetched ${totalItems} items across ${results.length} feeds`);

  const errors = results.filter((r) => r.error);
  if (errors.length > 0) {
    console.log(
      "feeds with errors:",
      errors.map((e) => `${e.sourceName}: ${e.error}`),
    );
  }

  // Every feed failed, so fail the job and let GitHub email us.
  if (totalItems === 0) throw new Error("no articles from any feed");

  console.log("storing in database...");
  await storeFeedItems(supabase, results);
  console.log("done");
}

run();
