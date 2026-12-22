import { expect, test } from "vitest";
import type { ArticleItem } from "@/components/dashboard/feed/FeedItem";
import { pickArticles } from "./pickArticles";

const article = (id: string, hour: number) =>
  ({
    id,
    publishedAt: new Date(Date.UTC(2026, 0, 1, hour)).toISOString(),
  }) as ArticleItem;

const ids = (items: ArticleItem[]) => items.map((item) => item.id);

test("a busy source can't push out a quiet one", () => {
  const busy = [article("busy1", 9), article("busy2", 8), article("busy3", 7)];
  const quiet = [article("quiet1", 1)];

  expect(ids(pickArticles([busy, quiet], 2))).toEqual(["busy1", "quiet1"]);
});

test("a source gets more places when the others have nothing", () => {
  const busy = [article("busy1", 9), article("busy2", 8), article("busy3", 7)];

  expect(ids(pickArticles([busy, []], 2))).toEqual(["busy1", "busy2"]);
});

test("shows the picked articles newest first", () => {
  const a = [article("a1", 5), article("a2", 4)];
  const b = [article("b1", 3)];

  expect(ids(pickArticles([a, b], 3))).toEqual(["a1", "a2", "b1"]);
});
