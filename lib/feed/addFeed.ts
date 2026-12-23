import type { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { followFeed } from "@/lib/topics/followFeed";
import { detectFeedFormat } from "./detectFeedFormat";
import { parseItems } from "./fetchAndParseFeed";
import { fetchFeedDocument } from "./fetchFeed";
import { findFeedLink } from "./findFeedLink";
import { parseFeedInfo } from "./parseFeed";
import { storeFeedItems } from "./storeFeedItems";

type Supabase = Awaited<ReturnType<typeof createClient>>;
type Admin = ReturnType<typeof createAdminClient>;
type Feed = { id: string; title: string };

export type AddFeedResult =
  | { status: "added" | "duplicate"; title: string }
  | { status: "error"; error: string };

const MAX_FEEDS = 200; // per person

const failed = (error: string): AddFeedResult => ({ status: "error", error });

// Follows a feed by its address, under a topic. The first person to add a feed
// also saves it and its articles; everyone after that shares them.
export async function addFeed(
  supabase: Supabase,
  userId: string,
  { url, topic }: { url: string; topic: string },
): Promise<AddFeedResult> {
  const { data: followed, error } = await supabase
    .from("user_feeds")
    .select("feed_id")
    .eq("user_id", userId);

  if (error) {
    console.error("addFeed: could not load feeds:", error);
    return failed("Couldn't save. Try again.");
  }

  // Users can't see feeds that other people added, so look with the admin client.
  const admin = createAdminClient();
  try {
    const feed = (await findFeed(admin, url)) ?? (await saveNewFeed(admin, url));
    if (!feed) return failed("We couldn't find a feed at that address.");

    if (followed.some((row) => row.feed_id === feed.id)) {
      return { status: "duplicate", title: feed.title };
    }
    if (followed.length >= MAX_FEEDS) {
      return failed(`You can follow up to ${MAX_FEEDS} sources.`);
    }

    const saved = await followFeed(supabase, userId, feed.id, topic);
    return saved
      ? { status: "added", title: feed.title }
      : failed("Couldn't save. Try again.");
  } catch (error) {
    console.error("addFeed failed:", error);
    return failed("Couldn't save. Try again.");
  }
}

async function findFeed(admin: Admin, url: string): Promise<Feed | null> {
  const { data, error } = await admin
    .from("feeds")
    .select("id, title")
    .eq("feed_url", url)
    .maybeSingle();
  if (error) throw new Error(`feed lookup failed: ${error.message}`);
  return data;
}

// Downloads the address. If it's a normal web page, tries the feed it links to.
async function downloadFeed(url: string) {
  const page = await fetchFeedDocument(url);
  const format = detectFeedFormat(page.xml);
  if (format !== "unknown") return { url, xml: page.xml, format };

  const link = findFeedLink(page.xml, page.url);
  if (!link) return null;
  const { xml } = await fetchFeedDocument(link);
  const linkFormat = detectFeedFormat(xml);
  return linkFormat === "unknown" ? null : { url: link, xml, format: linkFormat };
}

// Null when there's no feed at the address.
async function saveNewFeed(admin: Admin, url: string): Promise<Feed | null> {
  const found = await downloadFeed(url).catch((error) => {
    console.warn("addFeed: download failed:", error);
    return null;
  });
  if (!found) return null;

  const info = parseFeedInfo(found.xml);
  const title = info.title || new URL(found.url).hostname;
  const siteUrl = info.siteUrl || new URL(found.url).origin;

  // Skipped if the feed is already there, like when a web page led to a known one.
  const { error } = await admin.from("feeds").upsert(
    {
      title,
      feed_url: found.url,
      site_url: siteUrl,
      format: found.format,
      is_custom: true, // only visible to people who follow it
      last_fetched_at: new Date().toISOString(),
    },
    { onConflict: "feed_url", ignoreDuplicates: true },
  );
  if (error) throw new Error(`feed save failed: ${error.message}`);

  const feed = await findFeed(admin, found.url);
  if (!feed) throw new Error("the saved feed is missing");

  // Before following: a new follow starts with the articles that are there.
  const items = parseItems(found.xml, found.format, {
    name: title,
    siteUrl,
    category: "",
  });
  await storeFeedItems(admin, [
    { feedId: feed.id, sourceName: title, items, error: null },
  ]);
  return feed;
}
