import { sanitizeUrl } from "@/lib/sanitizeUrl";

// Tidies an address the user typed: "example.com/feed" → "https://example.com/feed".
// Returns "" if it can't be a web address.
export function tidyFeedUrl(value: string): string {
  const text = value.trim().replace(/^feed:(\/\/)?/i, "");
  const url = sanitizeUrl(/^[a-z][a-z\d+.-]*:/i.test(text) ? text : `https://${text}`);
  if (!url) return "";
  const parsed = new URL(url);
  if (!parsed.hostname.includes(".")) return "";
  parsed.hash = "";
  return parsed.href;
}
