// Resend only delivers to other people once we have our own domain. Until DIGEST_FROM
// holds an address on it, only the account in DIGEST_TEST_EMAIL can use the digest.

const TEST_FROM = "Frontpage <onboarding@resend.dev>"; // Resend's address for testing

export function canGetDigest(email: string | undefined): boolean {
  if (!email) return false;
  if (process.env.DIGEST_FROM) return true;
  return email.toLowerCase() === process.env.DIGEST_TEST_EMAIL?.toLowerCase();
}

export function getAddresses(email: string): { from: string; to: string } {
  if (process.env.DIGEST_FROM) return { from: process.env.DIGEST_FROM, to: email };
  // The Resend account can have another address than the account in the app.
  return { from: TEST_FROM, to: process.env.DIGEST_TEST_TO || email };
}
