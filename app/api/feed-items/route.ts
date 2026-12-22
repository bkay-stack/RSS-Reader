import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getFeedItems } from "@/components/dashboard/feed/getFeedItems";

export async function GET(request: Request) {
  const param = new URL(request.url).searchParams.get("sort");
  const sort = param === "oldest" ? "oldest" : "newest";

  const supabase = await createClient();

  try {
    // Check the user and load the posts at the same time.
    const [{ data }, items] = await Promise.all([
      supabase.auth.getUser(),
      getFeedItems(supabase, sort),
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
