import { beforeEach, expect, test, vi } from "vitest";
import { setItemSaved } from "./readState";
import { createClient } from "@/lib/supabase/server";

vi.mock("next/cache", () => ({ refresh: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn() }));

const ITEM = "3f0c1f6e-8a52-4c0e-9d0b-0d6f6c1f2a11";
const upsert = vi.fn();

function signIn(user: { id: string; is_anonymous?: boolean } | null) {
  vi.mocked(createClient).mockResolvedValue({
    auth: { getUser: async () => ({ data: { user } }) },
    from: () => ({ upsert }),
  } as never);
}

beforeEach(() => {
  upsert.mockReset().mockResolvedValue({ error: null });
  signIn({ id: "u1" });
});

test("saves for the signed-in user, and leaves the read mark alone", async () => {
  expect(await setItemSaved(ITEM, true)).toEqual({ error: null });
  expect(upsert.mock.calls[0][0]).toEqual({
    user_id: "u1",
    item_id: ITEM,
    is_saved: true,
    saved_at: expect.any(String),
  });
});

test("clears the saved date when unsaving", async () => {
  await setItemSaved(ITEM, false);
  expect(upsert.mock.calls[0][0]).toMatchObject({ is_saved: false, saved_at: null });
});

test("saves nothing for a guest", async () => {
  signIn({ id: "u1", is_anonymous: true });
  expect((await setItemSaved(ITEM, true)).error).toBe("Sign up to save articles.");
  expect(upsert).not.toHaveBeenCalled();
});

test("saves nothing for a bad id or a signed-out user", async () => {
  expect((await setItemSaved("nope", true)).error).toBeTruthy();
  signIn(null);
  expect((await setItemSaved(ITEM, true)).error).toBeTruthy();
  expect(upsert).not.toHaveBeenCalled();
});
