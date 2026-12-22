import type { SupabaseClient } from "@supabase/supabase-js";
import { expect, test } from "vitest";
import { fetchAllFeeds } from "./fetchAllFeeds";

test("throws when the feed list can't be loaded", async () => {
  const supabase = {
    from: () => ({
      select: async () => ({ data: null, error: { message: "bad key" } }),
    }),
  } as unknown as SupabaseClient;

  await expect(fetchAllFeeds(supabase)).rejects.toThrow("bad key");
});
