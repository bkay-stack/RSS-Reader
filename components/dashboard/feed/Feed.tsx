import { redirect } from "next/navigation";
import { requireUser } from "@/lib/supabase/requireUser";
import { createClient } from "@/lib/supabase/server";
import { GuestBanner } from "@/components/dashboard/GuestBanner";
import { getFeedItems } from "./getFeedItems";
import { getLastVisit } from "./getLastVisit";
import FeedClient from "./FeedClient";
import EmptyFeed from "./EmptyFeed";
import EmptyState from "@/components/dashboard/EmptyState";
import type { ReadScope } from "@/lib/feed/readState";
import { getScopeKey } from "./feedScope";
import TopicsPrompt from "@/components/topics/TopicsPrompt";
import {
  getSidebarData,
  type SidebarData,
} from "@/components/dashboard/getSidebarData";
import { hasChosenTopics } from "@/lib/topics/getTopics";

// The name and unread count of the topic or source on screen.
function findScope({ categories, totalUnread }: SidebarData, scope: ReadScope) {
  const { feedId, categoryId } = scope;
  if (feedId) {
    return categories.flatMap((c) => c.feeds).find((feed) => feed.id === feedId);
  }
  if (categoryId) return categories.find((c) => c.id === categoryId);
  return { name: "All Items", unread: totalUnread };
}

export default async function Feed({ scope }: { scope: ReadScope }) {
  const supabase = await createClient();

  // When this list was built; the pill counts articles that arrive after it.
  const loadedAt = new Date().toISOString();

  // Load everything at the same time. The sidebar data includes the unread total.
  const [user, items, lastVisit, sidebar, hasChosen] = await Promise.all([
    requireUser(),
    getFeedItems(supabase, "newest", { scope }),
    getLastVisit(supabase),
    getSidebarData(),
    hasChosenTopics(supabase),
  ]);

  // Not theirs, or no longer followed.
  const shown = findScope(sidebar, scope);
  if (!shown) redirect("/dashboard");

  const isEverything = getScopeKey(scope) === "all";
  const hasTopics = sidebar.categories.length > 0;
  // Guests see their own banner. Without topics, the empty feed asks instead.
  const showTopicsPrompt = !user.is_anonymous && hasTopics && !hasChosen;

  return (
    <FeedClient
      userId={user.id}
      title={shown.name}
      scope={scope}
      initialItems={items}
      unreadCount={shown.unread}
      lastVisit={lastVisit}
      loadedAt={loadedAt}
      emptyState={
        isEverything ? (
          <EmptyFeed
            hasTopics={hasTopics}
            isGuest={user.is_anonymous === true}
          />
        ) : (
          <EmptyState
            title="No articles here yet"
            text={`New articles from ${shown.name} will show up here.`}
            href="/dashboard"
            linkLabel="See all articles"
          />
        )
      }>
      {user.is_anonymous && <GuestBanner pendingEmail={user.new_email} />}

      {showTopicsPrompt && <TopicsPrompt />}
    </FeedClient>
  );
}
