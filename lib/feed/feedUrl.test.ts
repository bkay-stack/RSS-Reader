import { expect, test } from "vitest";
import { tidyFeedUrl } from "./feedUrl";

test.each([
  ["example.com/feed", "https://example.com/feed"],
  [" http://Example.com/feed#top ", "http://example.com/feed"],
  ["feed://example.com/rss", "https://example.com/rss"],
  ["feed:https://example.com/rss", "https://example.com/rss"],
  ["", ""],
  ["hello", ""],
  ["javascript:alert(1)", ""],
])("tidies %j to %j", (value, url) => {
  expect(tidyFeedUrl(value)).toBe(url);
});
