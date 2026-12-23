import { sanitizeUrl } from "@/lib/sanitizeUrl";
import { decodeHtmlEntities } from "./sanitizeText";

// Web pages name their feed in a tag like:
// <link rel="alternate" type="application/rss+xml" href="/feed">
export function findFeedLink(html: string, pageUrl: string): string | null {
  for (const [tag] of html.matchAll(/<link\s[^>]*>/gi)) {
    const attribute = (name: string) =>
      tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
    const read = (name: string) => {
      const match = attribute(name);
      return decodeHtmlEntities(match?.[1] ?? match?.[2] ?? match?.[3] ?? "");
    };

    const isAlternate = /\balternate\b/i.test(read("rel"));
    const isFeed = /^application\/(rss|atom)\+xml/i.test(read("type"));
    const url = isAlternate && isFeed && sanitizeUrl(read("href"), pageUrl);
    if (url) return url;
  }
  return null;
}
