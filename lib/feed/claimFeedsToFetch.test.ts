import { createClient } from "@supabase/supabase-js";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { claimFeedsToFetch } from "./claimFeedsToFetch";

const fetchMock = vi.fn<typeof fetch>();
const admin = createClient("https://test.supabase.co", "key", {
  global: { fetch: fetchMock },
});

beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2026-12-23T10:00:00Z") });
});
afterEach(() => {
  vi.useRealTimers();
});

test("claims only feeds that weren't refreshed in the last minute", async () => {
  fetchMock.mockResolvedValue(Response.json([{ id: "a" }]));

  expect(await claimFeedsToFetch(admin, ["a", "b"])).toEqual(["a"]);

  const [input, init] = fetchMock.mock.calls[0];
  const params = new URL(String(input)).searchParams;
  expect(params.get("id")).toBe("in.(a,b)");
  expect(params.get("or")).toBe(
    '(last_fetched_at.is.null,last_fetched_at.lt."2026-12-23T09:59:00.000Z")',
  );
  expect(init?.method).toBe("PATCH");
  expect(JSON.parse(String(init?.body))).toEqual({
    last_fetched_at: "2026-12-23T10:00:00.000Z",
  });
});

test("throws when the database refuses", async () => {
  fetchMock.mockResolvedValue(
    Response.json({ message: "nope" }, { status: 400 }),
  );

  await expect(claimFeedsToFetch(admin, ["a"])).rejects.toThrow("nope");
});
