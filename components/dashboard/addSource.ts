import type { AddFeedResult } from "@/lib/feed/addFeed";

// Follows a source by its address, under a topic.
export async function addSource(source: {
  url: string;
  topic: string;
}): Promise<AddFeedResult> {
  try {
    const response = await fetch("/api/feeds", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: source.url, topic: source.topic }),
    });
    return await response.json();
  } catch {
    return { status: "error", error: "Couldn't add it. Try again." };
  }
}
