"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { saveItemsRead } from "@/lib/feed/saveItemsRead";

// Anyone can call a server action, so check the input first.
const itemSchema = z.object({ itemId: z.uuid(), isRead: z.boolean() });

// Mark one article read (true) or unread (false) for the signed-in user.
export async function setItemRead(itemId: string, isRead: boolean) {
  const input = itemSchema.safeParse({ itemId, isRead });
  if (!input.success) return { error: "Invalid item." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You're signed out." };

  // One row per (user, article): add it, or update it if it's already there.
  const { error } = await supabase.from("user_item_state").upsert(
    {
      user_id: user.id,
      item_id: input.data.itemId,
      is_read: input.data.isRead,
      read_at: input.data.isRead ? new Date().toISOString() : null,
    },
    { onConflict: "user_id,item_id" },
  );

  if (error) {
    console.error("setItemRead failed:", error);
    return { error: "Couldn't save. Try again." };
  }

  // Redraw the page with what's now in the database.
  refresh();
  return { error: null };
}

// Mark several articles read at once, for "mark as read on scroll".
export async function setItemsRead(itemIds: string[]) {
  const result = await saveItemsRead(itemIds);
  if (!result.error) refresh();
  return result;
}

const saveSchema = z.object({ itemId: z.uuid(), isSaved: z.boolean() });

// Save (true) or unsave (false) one article for the signed-in user.
export async function setItemSaved(itemId: string, isSaved: boolean) {
  const input = saveSchema.safeParse({ itemId, isSaved });
  if (!input.success) return { error: "Invalid item." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You're signed out." };
  if (user.is_anonymous) return { error: "Sign up to save articles." };

  // Same row as the read mark. Columns left out here keep their value.
  const { error } = await supabase.from("user_item_state").upsert(
    {
      user_id: user.id,
      item_id: input.data.itemId,
      is_saved: input.data.isSaved,
      saved_at: input.data.isSaved ? new Date().toISOString() : null,
    },
    { onConflict: "user_id,item_id" },
  );

  if (error) {
    console.error("setItemSaved failed:", error);
    return { error: "Couldn't save. Try again." };
  }

  refresh();
  return { error: null };
}

// Which items "mark all" covers. Leave empty for everything.
export type ReadScope = { feedId?: string; categoryId?: string };

const markAllSchema = z.object({
  isRead: z.boolean(),
  feedId: z.uuid().optional(),
  categoryId: z.uuid().optional(),
});

// Mark many items read (true) or unread (false) in one go.
export async function markAllRead(isRead: boolean, scope: ReadScope = {}) {
  const input = markAllSchema.safeParse({ isRead, ...scope });
  if (!input.success) return { error: "Invalid request." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You're signed out." };

  const { error } = await supabase.rpc("mark_all_read", {
    p_is_read: input.data.isRead,
    p_feed_id: input.data.feedId ?? null,
    p_category_id: input.data.categoryId ?? null,
  });

  if (error) {
    console.error("markAllRead failed:", error);
    return { error: "Couldn't update. Try again." };
  }

  refresh();
  return { error: null };
}
