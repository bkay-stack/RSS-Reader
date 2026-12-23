import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

// Anyone can call the code that uses this, so check the input first.
const itemIdsSchema = z.array(z.uuid()).min(1).max(100);

// Marks articles read for the signed-in user.
export async function saveItemsRead(
  itemIds: unknown,
): Promise<{ error: string | null }> {
  const input = itemIdsSchema.safeParse(itemIds);
  if (!input.success) return { error: "Invalid items." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You're signed out." };

  const readAt = new Date().toISOString();
  const { error } = await supabase.from("user_item_state").upsert(
    [...new Set(input.data)].map((itemId) => ({
      user_id: user.id,
      item_id: itemId,
      is_read: true,
      read_at: readAt,
    })),
    { onConflict: "user_id,item_id" },
  );

  if (error) {
    console.error("saveItemsRead failed:", error);
    return { error: "Couldn't save. Try again." };
  }
  return { error: null };
}
