import type { JwtPayload } from "@supabase/supabase-js";
import { expect, test } from "vitest";
import { cameFromResetLink } from "./cameFromResetLink";

function claimsFor(method: string, minutesAgo: number) {
  const timestamp = Math.floor(Date.now() / 1000) - minutesAgo * 60;
  return { amr: [{ method, timestamp }] } as unknown as JwtPayload;
}

test.each([
  ["recovery", 5, true],
  ["otp", 5, true],
  ["recovery", 90, false],
  ["password", 5, false],
  ["oauth", 5, false],
])("%s sign-in %i minutes ago: %s", (method, minutesAgo, expected) => {
  expect(cameFromResetLink(claimsFor(method, minutesAgo))).toBe(expected);
});

test("no claims means no", () => {
  expect(cameFromResetLink(undefined)).toBe(false);
});
