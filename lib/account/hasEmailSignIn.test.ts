import type { User } from "@supabase/supabase-js";
import { expect, test } from "vitest";
import { hasEmailSignIn } from "./hasEmailSignIn";

const userWith = (...providers: string[]) =>
  ({ identities: providers.map((provider) => ({ provider })) }) as User;

test("is true when email is one of the ways to sign in", () => {
  expect(hasEmailSignIn(userWith("google", "email"))).toBe(true);
});

test("is false for Google-only accounts and missing data", () => {
  expect(hasEmailSignIn(userWith("google"))).toBe(false);
  expect(hasEmailSignIn({} as User)).toBe(false);
});
