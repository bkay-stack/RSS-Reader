import type { JwtPayload } from "@supabase/supabase-js";

const MAX_AGE_SECONDS = 60 * 60;

// How a session looks after opening a reset email ("otp" is the token_hash kind).
const EMAIL_LINK_METHODS = ["recovery", "otp"];

// True if this session started from an emailed link in the last hour.
// Supabase signs the claims, so the browser can't fake them.
export function cameFromResetLink(claims: JwtPayload | undefined): boolean {
  const oldestAllowed = Date.now() / 1000 - MAX_AGE_SECONDS;

  return (claims?.amr ?? []).some(
    (entry) =>
      typeof entry === "object" &&
      EMAIL_LINK_METHODS.includes(entry.method) &&
      entry.timestamp > oldestAllowed,
  );
}
