import { NextResponse } from "next/server";
import { refreshFeeds } from "@/lib/feed/refreshFeeds";
import { createClient } from "@/lib/supabase/server";

// When one of the user's sources was last checked.
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase
    .from("feeds")
    .select("last_fetched_at, user_feeds!inner ( id )")
    .not("last_fetched_at", "is", null)
    .order("last_fetched_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error("last sync lookup failed:", error);
    return NextResponse.json({ error: "Failed to load" }, { status: 500 });
  }
  return NextResponse.json({ lastSync: data?.last_fetched_at ?? null });
}

// Checks the user's sources now, except those checked in the last ?minutes=.
export async function POST(request: Request) {
  const minutes = Number(new URL(request.url).searchParams.get("minutes"));
  return NextResponse.json(await refreshFeeds(minutes));
}
