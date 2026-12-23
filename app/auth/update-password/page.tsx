import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Nav from "@/components/shared/nav/page";
import UpdatePasswordForm from "@/components/auth/UpdatePasswordForm";
import { cameFromResetLink } from "@/lib/auth/cameFromResetLink";
import { requireUser } from "@/lib/supabase/requireUser";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Choose a new password" };

export default async function UpdatePasswordPage() {
  // The reset email link signs the user in; without it, go home.
  await requireUser();

  // This form doesn't ask for the old password, so only a fresh reset link opens it.
  // Everyone else goes to Settings, which does ask.
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!cameFromResetLink(data?.claims)) redirect("/dashboard/settings/password");

  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="flex-1 flex flex-col items-center px-4 sm:px-6 py-10 bg-bg-secondary">
        <UpdatePasswordForm />
      </main>
    </div>
  );
}
