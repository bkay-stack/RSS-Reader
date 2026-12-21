import type { SupabaseClient } from "@supabase/supabase-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { storeFeedItems } from "./storeFeedItems";

type Results = Parameters<typeof storeFeedItems>[1];

const results = [
  { feedId: "f1", items: [{ id: "a" }, { id: "b" }] },
] as unknown as Results;

// A fake Supabase client that returns whatever we tell it to
function fakeSupabase(response: { data: unknown; error: unknown }) {
  const select = vi.fn().mockResolvedValue(response);
  const upsert = vi.fn(() => ({ select }));
  const from = vi.fn(() => ({ upsert }));
  const client = { from } as unknown as SupabaseClient;
  return { client, from, upsert };
}

describe("storeFeedItems", () => {
  afterEach(() => vi.restoreAllMocks());

  it("returns the number of new posts", async () => {
    const { client, upsert } = fakeSupabase({
      data: [{ guid: "a" }],
      error: null,
    });

    expect(await storeFeedItems(client, results)).toBe(1);
    expect(upsert).toHaveBeenCalledOnce();
  });

  it("skips the database when there are no posts", async () => {
    const { client, from } = fakeSupabase({ data: [], error: null });

    expect(await storeFeedItems(client, [])).toBe(0);
    expect(from).not.toHaveBeenCalled();
  });

  it("throws when the save fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { client } = fakeSupabase({
      data: null,
      error: { message: "denied" },
    });

    await expect(storeFeedItems(client, results)).rejects.toThrow(
      "Could not save new posts",
    );
  });
});
