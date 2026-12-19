"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function logout() {
  console.log("SIGN OUT HANDLER RUNNING");
  const supabase = await createClient(); // drop the await if yours is sync

  const { error } = await supabase.auth.signOut();
  console.log("signOut error:", error);

  if (error) {
    console.error("Sign out failed:", error.message);
    return; // stay on the page if Supabase refused
  }

  revalidatePath("/", "layout"); // throw away cached server pages
  redirect("/"); // MUST be outside any try/catch
}
