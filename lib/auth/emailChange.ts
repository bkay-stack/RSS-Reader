import type { EmailOtpType, SupabaseClient } from "@supabase/supabase-js";

// Public page that shows how the email change went.
export const EMAIL_CHANGE_PATH = "/auth/email-change";

export type EmailChangeStatus = "done" | "one-more" | "failed";

// Reads a clicked email-change link and says what happened.
export async function confirmEmailChange(
  supabase: SupabaseClient,
  params: URLSearchParams,
): Promise<EmailChangeStatus> {
  const code = params.get("code");
  const tokenHash = params.get("token_hash");
  const type = params.get("type") as EmailOtpType | null;

  if (code) {
    // Supabase only sends a code once the email has changed. This just signs
    // the browser in, and it fails harmlessly in a different browser.
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) console.warn("email change sign-in skipped:", error.message);
    return "done";
  }

  if (tokenHash && type) {
    const { data, error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });
    if (error) {
      console.error("email change failed:", error.message);
      return "failed";
    }
    // No session yet means the other address still has to confirm.
    return data.session ? "done" : "one-more";
  }

  // Supabase sends only a message after the first of two links.
  if (params.has("message") && !params.has("error_code")) return "one-more";

  console.error("email change failed:", params.get("error_code") ?? "no code");
  return "failed";
}
