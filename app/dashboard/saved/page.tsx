import type { Metadata } from "next";
import EmptyState from "@/components/dashboard/EmptyState";
import GuestSignUpPage from "@/components/dashboard/GuestSignUpPage";
import ArticlesPage from "@/components/dashboard/feed/ArticlesPage";
import { getSavedItems } from "@/components/dashboard/feed/getFeedItems";
import { requireUser } from "@/lib/supabase/requireUser";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Saved" };

export default async function SavedPage() {
  const supabase = await createClient();
  // Check the user and load the articles at the same time.
  const [items, user] = await Promise.all([getSavedItems(supabase), requireUser()]);

  if (user.is_anonymous) {
    return (
      <GuestSignUpPage
        title="Saved"
        text="Create an account to save articles for later. You keep the sources you follow now."
      />
    );
  }

  return (
    <ArticlesPage
      title="Saved"
      summary={items.length === 1 ? "1 article" : `${items.length} articles`}
      items={items}
      emptyState={
        <EmptyState
          title="Nothing saved yet"
          text="Tap the bookmark on any article to keep it here for later."
          href="/dashboard"
          linkLabel="Browse articles"
        />
      }
    />
  );
}
