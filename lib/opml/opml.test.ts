// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { buildOpml } from "./buildOpml";
import { parseOpml } from "./parseOpml";

test("reads the sample file, with its topics", () => {
  const result = parseOpml(readFileSync("data/sample-feeds.opml", "utf8"));
  expect(result?.feeds).toHaveLength(20);
  expect(result?.feeds[0]).toEqual({
    title: "CSS-Tricks",
    url: "https://css-tricks.com/feed/",
    topic: "Frontend",
  });
});

test("handles nesting, other spellings, repeats and bad addresses", () => {
  const result = parseOpml(`<opml version="1.0"><body>
    <outline text="No folder" xmlurl="http://a.com/rss"/>
    <outline text="Outer"><outline text="Inner">
      <outline text="B" XMLURL="https://b.com/rss"/>
      <outline text="B again" xmlUrl="https://b.com/rss"/>
      <outline text="Bad" xmlUrl="javascript:alert(1)"/>
    </outline></outline>
  </body></opml>`);
  expect(result).toEqual({
    feeds: [
      { title: "No folder", url: "http://a.com/rss", topic: "My sources" },
      { title: "B", url: "https://b.com/rss", topic: "Inner" },
    ],
    invalidCount: 1,
  });
});

test.each(["", "hello", "<html><body/></html>", "<opml><body>"])(
  "refuses %j",
  (text) => {
    expect(parseOpml(text)?.feeds ?? []).toEqual([]);
  },
);

test("an exported file can be imported again", () => {
  const feed = {
    title: 'Tom & "Jerry" <3',
    feedUrl: "https://a.com/rss?x=1&y=2",
    siteUrl: "https://a.com/",
  };
  const file = buildOpml([{ name: "Backend & DevOps", feeds: [feed] }], new Date(0));
  expect(parseOpml(file)?.feeds).toEqual([
    { title: feed.title, url: feed.feedUrl, topic: "Backend & DevOps" },
  ]);
});
