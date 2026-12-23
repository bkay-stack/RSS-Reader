import type { User } from "@supabase/supabase-js";
import { expect, test } from "vitest";
import { getAccount } from "./getAccount";

function makeUser(fields: Partial<User>): User {
  return { user_metadata: {}, ...fields } as User;
}

test("uses the name from sign-up", () => {
  const account = getAccount(
    makeUser({
      email: "ada@example.com",
      user_metadata: { full_name: " Ada King Lovelace " },
    }),
  );
  expect(account).toEqual({
    name: "Ada King Lovelace",
    email: "ada@example.com",
    initials: "AL",
    photoUrl: null,
    isGuest: false,
  });
});

test("falls back to the provider's name, then the email", () => {
  expect(
    getAccount(makeUser({ user_metadata: { name: "Grace Hopper" } })).name,
  ).toBe("Grace Hopper");
  expect(getAccount(makeUser({ email: "sam@example.com" }))).toMatchObject({
    name: "sam",
    initials: "S",
  });
});

test("gives each new photo its own address", () => {
  const withVersion = (photo_version: unknown) =>
    getAccount(makeUser({ user_metadata: { photo_version } })).photoUrl;

  expect(withVersion("a1")).toBe("/api/profile-photo?v=a1");
  // Users can edit this value themselves, so it must stay inside the address.
  expect(withVersion("a&b=//evil.com")).toBe(
    "/api/profile-photo?v=a%26b%3D%2F%2Fevil.com",
  );
  expect(withVersion(null)).toBeNull();
  expect(withVersion(42)).toBeNull();
});

test("shows guests as Guest, even with a sign-up waiting", () => {
  const guest = makeUser({
    is_anonymous: true,
    email: "",
    user_metadata: { full_name: "Ada" },
  });
  expect(getAccount(guest)).toMatchObject({ name: "Guest", isGuest: true });
});
