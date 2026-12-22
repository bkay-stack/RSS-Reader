import type { User } from "@supabase/supabase-js";
import { beforeEach, expect, test, vi } from "vitest";
import feedsData from "@/data/sample-feeds.json";
import { saveTopics } from "./saveTopics";

type Call = { table: string; action: string; value?: unknown };
type Supabase = Parameters<typeof saveTopics>[0];

const user = { id: "u1" } as User;
let calls: Call[];

beforeEach(() => {
  calls = [];
});

// A fake Supabase that remembers writes and answers reads from the sample data.
function fakeSupabase({
  failOn,
  followed = [],
}: { failOn?: string; followed?: string[] } = {}) {
  function from(table: string) {
    let action = "select";
    let names: string[] = [];

    function answer() {
      if (failOn === `${table}.${action}`) {
        return { data: null, error: { message: "denied" } };
      }
      if (table === "feeds") {
        const feeds = feedsData.categories.flatMap((c) => c.feeds);
        return {
          data: feeds.map((f) => ({ id: f.feedUrl, feed_url: f.feedUrl })),
          error: null,
        };
      }
      // Reading the topics they have now, with the sources in each.
      if (table === "categories" && action === "select" && names.length === 0) {
        return {
          data: followed.map((name) => ({ name, user_feeds: [{ id: "f1" }] })),
          error: null,
        };
      }
      return { data: names.map((name) => ({ id: name, name })), error: null };
    }

    const query = {
      select: () => query,
      eq: () => query,
      in: (column: string, values: string[]) => {
        if (action === "delete") calls.push({ table, action, value: values });
        if (column === "name") names = values;
        return query;
      },
      upsert: (value: unknown) => {
        action = "upsert";
        calls.push({ table, action, value });
        if (table === "categories") {
          names = (value as { name: string }[]).map((row) => row.name);
        }
        return query;
      },
      delete: () => {
        action = "delete";
        return query;
      },
      then: (resolve: (value: unknown) => void) => resolve(answer()),
    };
    return query;
  }
  return { from } as unknown as Supabase;
}

const wrote = (table: string, action: string) =>
  calls.find((c) => c.table === table && c.action === action);

test("adds the picked topics and removes the rest, feeds first", async () => {
  const result = await saveTopics(fakeSupabase(), user, ["Design"], {
    chosenByUser: true,
  });

  const others = feedsData.categories
    .map((c) => c.name)
    .filter((name) => name !== "Design");

  expect(result).toEqual({ failed: [] });
  expect(wrote("categories", "upsert")?.value).toEqual([
    { user_id: "u1", name: "Design" },
  ]);
  expect(calls.filter((c) => c.action === "delete")).toEqual([
    { table: "user_feeds", action: "delete", value: others },
    { table: "categories", action: "delete", value: others },
  ]);
  expect(wrote("user_preferences", "upsert")).toBeDefined();
});

test("doesn't count a guest's sample topics as their choice", async () => {
  const all = feedsData.categories.map((c) => c.name);
  await saveTopics(fakeSupabase(), user, all, { chosenByUser: false });

  expect(wrote("user_preferences", "upsert")).toBeUndefined();
  expect(calls.some((c) => c.action === "delete")).toBe(false);
});

test("removes nothing if adding fails", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const supabase = fakeSupabase({ failOn: "user_feeds.upsert" });

  const result = await saveTopics(supabase, user, ["Design"], {
    chosenByUser: true,
  });

  expect(result).toEqual({ failed: ["Design"] });
  expect(calls.some((c) => c.action === "delete")).toBe(false);
});

test("leaves the sources alone in topics they already follow", async () => {
  await saveTopics(
    fakeSupabase({ followed: ["Frontend"] }),
    user,
    ["Frontend", "Design"],
    { chosenByUser: true },
  );

  const rows = wrote("user_feeds", "upsert")?.value as { category_id: string }[];
  expect(new Set(rows.map((row) => row.category_id))).toEqual(new Set(["Design"]));
});

test("only removes when every picked topic is already followed", async () => {
  const supabase = fakeSupabase({ followed: ["Frontend", "Design"] });
  const result = await saveTopics(supabase, user, ["Frontend"], {
    chosenByUser: true,
  });

  expect(result).toEqual({ failed: [] });
  expect(wrote("user_feeds", "upsert")).toBeUndefined();
  expect(wrote("user_feeds", "delete")).toBeDefined();
});
