import { tidyFeedUrl } from "@/lib/feed/feedUrl";

export type ImportFeed = { title: string; url: string; topic: string };

export const DEFAULT_TOPIC = "My sources";

// Attribute names differ between apps: xmlUrl, xmlurl, XMLURL...
function readAttribute(outline: Element, name: string): string {
  const attribute = [...outline.attributes].find(
    (a) => a.name.toLowerCase() === name,
  );
  return attribute?.value.trim() ?? "";
}

const getName = (outline: Element) =>
  readAttribute(outline, "title") || readAttribute(outline, "text");

// The closest folder around a source becomes its topic.
function getTopic(outline: Element): string {
  const folder = outline.parentElement?.closest("outline");
  return (folder && getName(folder).slice(0, 50)) || DEFAULT_TOPIC;
}

// Reads an OPML file in the browser. Repeated sources are listed once.
// Null if it isn't an OPML file.
export function parseOpml(text: string): {
  feeds: ImportFeed[];
  invalidCount: number; // sources without a usable address
} | null {
  const file = new DOMParser().parseFromString(text, "text/xml");
  if (file.documentElement.nodeName.toLowerCase() !== "opml") return null;

  const feeds = new Map<string, ImportFeed>();
  let invalidCount = 0;

  for (const outline of file.querySelectorAll("outline")) {
    const address = readAttribute(outline, "xmlurl");
    if (!address) continue; // a folder
    const url = tidyFeedUrl(address);
    if (!url) invalidCount++;
    else if (!feeds.has(url)) {
      feeds.set(url, { title: getName(outline) || url, url, topic: getTopic(outline) });
    }
  }
  return { feeds: [...feeds.values()], invalidCount };
}
