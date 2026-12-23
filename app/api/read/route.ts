import { NextResponse } from "next/server";
import { saveItemsRead } from "@/lib/feed/saveItemsRead";

// Marks an article read while the browser is leaving for it. A normal save would be
// cancelled when the page closes, so FeedItemRow sends this one with sendBeacon.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const { error } = await saveItemsRead(body?.itemIds);
  return NextResponse.json({ error }, { status: error ? 400 : 200 });
}
