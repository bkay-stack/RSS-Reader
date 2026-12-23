import type { User } from "@supabase/supabase-js";
import { getPhotoUrl } from "./profilePhoto";

export type Account = {
  name: string;
  email: string;
  initials: string;
  photoUrl: string | null;
  isGuest: boolean;
};

function readText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

// First letters of the first and last word: "Ada King Lovelace" → "AL".
function getInitials(name: string): string {
  const words = name.split(/\s+/);
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return picked.map((word) => [...word][0] ?? "").join("").toUpperCase();
}

// What we show about the signed-in user.
export function getAccount(user: User): Account {
  const isGuest = user.is_anonymous === true;
  const email = user.email ?? "";

  // Email sign-up saves full_name. Google and GitHub may only send name.
  const savedName =
    readText(user.user_metadata?.full_name) ||
    readText(user.user_metadata?.name);

  const name = isGuest ? "Guest" : savedName || email.split("@")[0] || "Reader";

  return {
    name,
    email,
    initials: getInitials(name),
    photoUrl: getPhotoUrl(user.user_metadata?.photo_version),
    isGuest,
  };
}
