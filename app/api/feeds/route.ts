import { NextResponse } from "next/server";
import { z } from "zod";
import { addFeed } from "@/lib/feed/addFeed";
import { tidyFeedUrl } from "@/lib/feed/feedUrl";
import { createClient } from "@/lib/supabase/server";

const inputSchema = z.object({
  url: z.string().max(2000).transform(tidyFeedUrl),
  topic: z.string().trim().min(1).max(50),
});

// Adds a feed by its address. A plain request, not a server action, so an import
// can add several at the same time.
export async function POST(request: Request) {
  const input = inputSchema.safeParse(await request.json().catch(() => null));
  if (!input.success || !input.data.url) {
    return refuse("That doesn't look like a web address.", 400);
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return refuse("You're signed out.", 401);
  // Guest accounts are free to make, so they can't fill the shared feed list.
  if (user.is_anonymous) return refuse("Sign up to add your own sources.", 403);

  return NextResponse.json(await addFeed(supabase, user.id, input.data));
}

function refuse(error: string, status: number) {
  return NextResponse.json({ status: "error", error }, { status });
}
