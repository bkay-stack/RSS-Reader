"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function logout() {
  const supabase = await createClient();

  // Without a scope, Supabase signs the user out on EVERY device
  const { error } = await supabase.auth.signOut({ scope: "local" });

  if (error) {
    console.error("Sign out failed:", error.message);
    return { error: "Couldn't sign you out. Please try again." };
  }

  revalidatePath("/", "layout");
  redirect("/");
}
