import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// How many new articles the user's starred sources have.
export async function GET() {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("new_starred_count");

  if (error) {
    console.error("starred count failed:", error);
    return NextResponse.json({ error: "Failed to load" }, { status: 500 });
  }
  return NextResponse.json({ count: data });
}
