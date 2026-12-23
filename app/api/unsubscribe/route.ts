import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";

// Turns the digest off for the link in the email. No sign-in needed: the token is secret.
// Email apps call this themselves; people get here from the button on /unsubscribe.
export async function POST(request: Request) {
  const url = new URL(request.url);
  const token = z.uuid().safeParse(url.searchParams.get("token"));
  if (!token.success) return new Response("Invalid link", { status: 400 });

  const { error } = await createAdminClient()
    .from("digest_emails")
    .update({ is_on: false })
    .eq("unsubscribe_token", token.data);
  if (error) {
    console.error("unsubscribe failed:", error);
    return new Response("Couldn't unsubscribe. Try again.", { status: 500 });
  }

  const form = await request.formData().catch(() => null);
  if (form?.get("List-Unsubscribe")) return new Response("Unsubscribed");
  // Relative, so it's right behind any host.
  return new NextResponse(null, {
    status: 303,
    headers: { Location: "/unsubscribe?done=1" },
  });
}
