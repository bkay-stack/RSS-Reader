import type { User } from "@supabase/supabase-js";

// False for people who only sign in with Google or GitHub.
export function hasEmailSignIn(user: User): boolean {
  return user.identities?.some(({ provider }) => provider === "email") ?? false;
}
