import { createClient } from "@supabase/supabase-js";
import { sendDigests } from "../lib/digest/sendDigests";

// Sends the daily digest emails. With --test, sends one to the test account right now.
async function run() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.log("RESEND_API_KEY isn't set, so no digests are sent");
    return;
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  );
  const isTest = process.argv.includes("--test");
  const sent = await sendDigests(supabase, { apiKey, isTest });
  console.log(`digests sent: ${sent}`);

  if (isTest && sent === 0) {
    console.log(
      "Check that DIGEST_TEST_EMAIL is your account's email, that the digest is on in Settings, and that you have unread articles from the last 24 hours.",
    );
  }
}

run();
