"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { saveTopics } from "@/lib/topics/saveTopics";

// Anyone can call a server action, so check the input first.
const topicsSchema = z.array(z.string().max(100)).min(1).max(50);

// Save the topics the user picked, in onboarding or in Settings.
export async function applyOnboardingSelection(
  selectedCategoryNames: string[],
) {
  const names = topicsSchema.parse(selectedCategoryNames);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const result = await saveTopics(supabase, user, names, {
    chosenByUser: true,
  });

  // The sidebar and feed depend on the topics.
  revalidatePath("/dashboard", "layout");
  return result;
}
