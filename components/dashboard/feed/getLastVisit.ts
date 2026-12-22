import { createClient } from "@/lib/supabase/server";

// When the user last opened the feed. Null on their first visit.
export async function getLastVisit(
  supabase: Awaited<ReturnType<typeof createClient>>,
): Promise<string | null> {
  const { data, error } = await supabase
    .from("user_preferences")
    .select("last_visited_at")
    .maybeSingle();

  if (error) {
    console.error("last visit lookup failed:", error);
    return null;
  }

  return data?.last_visited_at ?? null;
}
