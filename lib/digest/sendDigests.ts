import type { SupabaseClient } from "@supabase/supabase-js";
import { SITE_URL } from "../siteUrl";
import { buildDigestEmail, type DigestArticle } from "./buildDigestEmail";
import { canGetDigest, getAddresses } from "./digestAccess";

// Resend's free plan allows 100 emails a day. Leave some for sign-up emails.
const MAX_PER_RUN = 90;
const PAUSE_MS = 250; // Resend allows a few emails per second

type Recipient = {
  user_id: string;
  email: string;
  unsubscribe_token: string;
  local_date: string;
};

type SendOptions = {
  apiKey: string;
  // Send now, even if it's too early or today's was already sent. For testing.
  isTest?: boolean;
};

// Emails today's digest to everyone who should get it now. Returns how many were sent.
export async function sendDigests(
  admin: SupabaseClient,
  { apiKey, isTest = false }: SendOptions,
): Promise<number> {
  const { data, error } = await admin.rpc("digest_recipients", {
    p_only_due: !isTest,
  });
  if (error) throw new Error(`could not load recipients: ${error.message}`);

  // A test only ever goes to the test account.
  const testEmail = process.env.DIGEST_TEST_EMAIL?.toLowerCase();
  const recipients = (data as Recipient[])
    .filter(({ email }) =>
      isTest ? email.toLowerCase() === testEmail : canGetDigest(email),
    )
    .slice(0, MAX_PER_RUN);

  let sent = 0;
  for (const recipient of recipients) {
    const result = await sendDigest(admin, recipient, apiKey, isTest);
    if (result === "limit") {
      console.log("the email limit is reached, so the rest will wait");
      break;
    }
    if (result === "sent") {
      sent++;
      await new Promise((done) => setTimeout(done, PAUSE_MS));
    }
  }
  return sent;
}

async function sendDigest(
  admin: SupabaseClient,
  { user_id, email, unsubscribe_token, local_date }: Recipient,
  apiKey: string,
  isTest: boolean,
): Promise<"sent" | "skipped" | "limit"> {
  const { data, error } = await admin.rpc("digest_articles", {
    p_user_id: user_id,
  });
  if (error) {
    console.error("digest articles failed:", error.message);
    return "skipped";
  }
  // Nothing new yet: a later run today can still send it.
  const articles = data as DigestArticle[];
  if (articles.length === 0) return "skipped";

  const query = `?token=${unsubscribe_token}`;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      // If a run stops halfway and tries again, Resend won't send the same day twice.
      ...(!isTest && { "Idempotency-Key": `digest/${user_id}/${local_date}` }),
    },
    body: JSON.stringify({
      ...getAddresses(email),
      ...buildDigestEmail(articles, {
        digestUrl: `${SITE_URL}/dashboard/digest`,
        unsubscribeUrl: `${SITE_URL}/unsubscribe${query}`,
      }),
      // Email apps show their own unsubscribe button with these.
      headers: {
        "List-Unsubscribe": `<${SITE_URL}/api/unsubscribe${query}>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
    }),
  });

  if (response.status === 429) return "limit";
  // 409: this exact day was already sent, so only our own note is missing.
  if (!response.ok && response.status !== 409) {
    const { name } = await response.json().catch(() => ({ name: "unknown" }));
    console.error(`digest email failed: ${response.status} ${name}`);
    return "skipped";
  }

  if (!isTest) {
    const { error: saveError } = await admin
      .from("digest_emails")
      .update({ last_sent_at: new Date().toISOString() })
      .eq("user_id", user_id);
    if (saveError) console.error("digest note failed:", saveError.message);
  }
  return "sent";
}
