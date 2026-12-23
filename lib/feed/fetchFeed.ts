import { safeFetch } from "./safeFetch";

// Decodes the feed in its own encoding (from <?xml encoding> or the header).
function decodeFeed(bytes: ArrayBuffer, contentType: string | null): string {
  const start = new TextDecoder("latin1").decode(bytes.slice(0, 200));
  const charset =
    start.match(/<\?xml[^>]*encoding=["']([\w.:-]+)["']/i)?.[1] ??
    contentType?.match(/charset=["']?([\w.:-]+)/i)?.[1] ??
    "utf-8";

  try {
    return new TextDecoder(charset).decode(bytes);
  } catch {
    // Unknown encoding → UTF-8.
    return new TextDecoder().decode(bytes);
  }
}

// Downloads a feed. Also returns where it ended up after redirects.
export async function fetchFeedDocument(
  feedUrl: string,
): Promise<{ url: string; xml: string }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);

  try {
    const { url, body, contentType } = await safeFetch(
      feedUrl,
      controller.signal,
    );
    return { url, xml: decodeFeed(body, contentType) };
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error(`Feed fetch timed out after 10s: ${feedUrl}`);
    }
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchFeedXML(feedUrl: string): Promise<string> {
  return (await fetchFeedDocument(feedUrl)).xml;
}
