import type { createClient } from "@/lib/supabase/server";

type Supabase = Awaited<ReturnType<typeof createClient>>;

// Names of the topics the user has now.
export async function getSelectedTopics(
  supabase: Supabase,
  userId: string,
): Promise<string[]> {
  const { data, error } = await supabase
    .from("categories")
    .select("name")
    .eq("user_id", userId);

  // Stop here: an empty picker could make them remove topics by mistake.
  if (error) throw new Error(`topics fetch failed: ${error.message}`);
  return data.map((c) => c.name);
}

// Has the user picked topics themselves? Guests' sample topics don't count.
export async function hasChosenTopics(
  supabase: Supabase,
  userId: string,
): Promise<boolean> {
  const { data, error } = await supabase
    .from("user_preferences")
    .select("onboarding_completed_at")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("topics status lookup failed:", error);
    return true; // don't nag when we can't tell
  }
  return Boolean(data?.onboarding_completed_at);
}
