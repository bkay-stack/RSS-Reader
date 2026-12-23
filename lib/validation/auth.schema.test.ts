import { expect, test } from "vitest";
import { signupSchema } from "./auth.schema";

const signUp = (password: string) =>
  signupSchema.safeParse({ name: "Ada", email: "ada@example.com", password });

// Supabase rejects these too, so the form has to catch them first.
test("a password needs a lowercase letter", () => {
  const result = signUp("PASSWORD1!");
  expect(result.error?.issues.map((issue) => issue.message)).toEqual([
    "Must contain at least one lowercase letter",
  ]);
  expect(signUp("Password1!").success).toBe(true);
});
