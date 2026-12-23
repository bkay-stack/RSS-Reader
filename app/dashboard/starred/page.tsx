import type { Metadata } from "next";
import EmptyState from "@/components/dashboard/EmptyState";
import GuestSignUpPage from "@/components/dashboard/GuestSignUpPage";
import ArticlesPage from "@/components/dashboard/feed/ArticlesPage";
import { getFeedItems } from "@/components/dashboard/feed/getFeedItems";
import StarredVisit from "@/components/dashboard/starred/StarredVisit";
import { requireUser } from "@/lib/supabase/requireUser";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Starred" };

export default async function StarredPage() {
  const supabase = await createClient();
  // Check the user and load the articles at the same time.
  const [items, user] = await Promise.all([
    getFeedItems(supabase, "newest", { starredOnly: true }),
    requireUser(),
  ]);

  if (user.is_anonymous) {
    return (
      <GuestSignUpPage
        title="Starred"
        text="Create an account to star the sources you don't want to miss. You keep the sources you follow now."
      />
    );
  }

  return (
    <>
      <StarredVisit />
      <ArticlesPage
        title="Starred"
        summary="The latest from your favourite sources"
        items={items}
        emptyState={
          <EmptyState
            title="Nothing from starred sources yet"
            text="Star the sources you don't want to miss. The number on the star at the top turns blue when they have new articles."
            href="/dashboard/discover"
            linkLabel="Choose sources"
          />
        }
      />
    </>
  );
}
