"use server";

import { createClient } from "@/lib/supabase/server";

// The Starred page was opened, so its articles no longer count as new.
export async function recordStarredVisit() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { error } = await supabase
    .from("user_preferences")
    .upsert(
      { user_id: user.id, starred_seen_at: new Date().toISOString() },
      { onConflict: "user_id" },
    );
  if (error) console.error("recordStarredVisit failed:", error);
}
