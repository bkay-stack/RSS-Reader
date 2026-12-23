import { expect, test } from "vitest";
import { findFeedLink } from "./findFeedLink";

const page = "https://example.com/blog/";

test("finds the feed a page links to", () => {
  const html = `<html><head>
    <link rel="stylesheet" href="/style.css">
    <link href='feed.xml?a=1&amp;b=2' type='application/rss+xml' rel='alternate' title="Blog">
  </head></html>`;
  expect(findFeedLink(html, page)).toBe("https://example.com/blog/feed.xml?a=1&b=2");
});

test.each([
  "<p>No links here</p>",
  '<link rel="alternate" hreflang="fr" href="/fr">',
  '<link rel="alternate" type="application/atom+xml" href="javascript:alert(1)">',
])("finds nothing in %s", (html) => {
  expect(findFeedLink(html, page)).toBeNull();
});
