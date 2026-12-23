import { NextResponse } from "next/server";
import { z } from "zod";
import { canGetDigest } from "@/lib/digest/digestAccess";
import { createClient } from "@/lib/supabase/server";

// Whether this user can get the daily digest email, and whether it's on.
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!canGetDigest(user?.email)) {
    return NextResponse.json({ isAvailable: false, isOn: false });
  }

  const { data, error } = await supabase
    .from("digest_emails")
    .select("is_on")
    .maybeSingle();
  if (error) console.error("digest setting lookup failed:", error);

  return NextResponse.json({ isAvailable: !error, isOn: data?.is_on ?? false });
}

const inputSchema = z.object({
  isOn: z.boolean(),
  timeZone: z.string().min(1).max(64),
});

// Turns the daily digest email on or off.
export async function POST(request: Request) {
  const input = inputSchema.safeParse(await request.json().catch(() => null));
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!input.success || !user || !canGetDigest(user.email)) {
    return NextResponse.json({ error: "Not allowed" }, { status: 400 });
  }

  const { error } = await supabase.from("digest_emails").upsert({
    user_id: user.id,
    is_on: input.data.isOn,
    time_zone: input.data.timeZone,
  });
  if (error) {
    console.error("digest setting save failed:", error);
    return NextResponse.json({ error: "Couldn't save" }, { status: 500 });
  }
  return NextResponse.json({ isAvailable: true, isOn: input.data.isOn });
}
