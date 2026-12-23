import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { readScope } from "@/components/dashboard/feed/feedScope";
import { getFeedItems } from "@/components/dashboard/feed/getFeedItems";

export async function GET(request: Request) {
  const params = Object.fromEntries(new URL(request.url).searchParams);
  const sort = params.sort === "oldest" ? "oldest" : "newest";
  const scope = readScope(params);
  // Not a whole number: start from the first article.
  const offset = /^\d{1,6}$/.test(params.offset) ? Number(params.offset) : 0;

  const supabase = await createClient();

  try {
    // Check the user and load the posts at the same time.
    const [{ data }, items] = await Promise.all([
      supabase.auth.getUser(),
      getFeedItems(supabase, sort, { scope, offset }),
    ]);

    if (!data.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.json({ items });
  } catch {
    return NextResponse.json(
      { error: "Failed to load posts" },
      { status: 500 },
    );
  }
}
