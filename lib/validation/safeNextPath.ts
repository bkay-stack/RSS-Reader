// Keeps ?next= only if it's a path on this site, so sign-in can't redirect elsewhere.
// "/dashboard" → kept; "//evil.com", "/\evil.com", "@evil.com" → fallback.

const SITE = "http://this-site.invalid"; // stand-in, only used to compare

export function safeNextPath(next: string | null, fallback: string): string {
  if (!next?.startsWith("/") || !URL.canParse(next, SITE)) return fallback;

  // Browsers drop hidden tabs and line breaks, so "/<tab>/evil.com" means "//evil.com".
  // Resolving the link the way they do shows where it really goes.
  return new URL(next, SITE).origin === SITE ? next : fallback;
}
