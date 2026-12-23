import { fetchFeedXML } from "./fetchFeed";
import { detectFeedFormat } from "./detectFeedFormat";
import {
  parseRSSFeed,
  parseAtomFeed,
  parseRDFFeed,
  type FeedSourceMeta,
  type ParsedArticle,
} from "./parseFeed";

export type FeedFetchResult = {
  sourceName: string;
  items: ParsedArticle[];
  error: string | null;
};

// The feed's articles, without those that have no id or a repeated id (they can't be saved).
export function parseItems(
  xml: string,
  format: "rss" | "atom" | "rdf",
  source: FeedSourceMeta,
): ParsedArticle[] {
  const parsed =
    format === "atom"
      ? parseAtomFeed(xml, source)
      : format === "rdf"
        ? parseRDFFeed(xml, source)
        : parseRSSFeed(xml, source);

  const seen = new Set<string>();
  return parsed.filter((item) => {
    if (!item.id || seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

export async function fetchAndParseFeed(
  feedUrl: string,
  source: FeedSourceMeta,
): Promise<FeedFetchResult> {
  try {
    const xml = await fetchFeedXML(feedUrl);
    const format = detectFeedFormat(xml);

    if (format === "unknown") {
      return {
        sourceName: source.name,
        items: [],
        error: `Unrecognized feed format for ${source.name}`,
      };
    }

    const items = parseItems(xml, format, source);

    // No items means something's wrong, so report it.
    if (items.length === 0) {
      return {
        sourceName: source.name,
        items: [],
        error: `No items found in ${source.name}`,
      };
    }

    return { sourceName: source.name, items, error: null };
  } catch (err) {
    return {
      sourceName: source.name,
      items: [],
      error: err instanceof Error ? err.message : "Unknown fetch error",
    };
  }
}
