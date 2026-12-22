import { requireUser } from "@/lib/supabase/requireUser";
import { createClient } from "@/lib/supabase/server";
import { GuestBanner } from "@/components/dashboard/GuestBanner";
// import FeedHeader from "./FeedHeader";
// import FeedList from "./FeedList";
import { getFeedItems } from "./getFeedItems";
import { getNewItemCount } from "./getNewItemCount";
import FeedClient from "./FeedClient";
import EmptyFeed from "./EmptyFeed";
import TopicsPrompt from "@/components/topics/TopicsPrompt";
import { getSidebarData } from "@/components/dashboard/getSidebarData";
import { hasChosenTopics } from "@/lib/topics/getTopics";

export default async function Feed() {
  const supabase = await createClient();

  // When this list was built; the pill counts articles that arrive after it.
  const loadedAt = new Date().toISOString();

  // Load everything at the same time. The sidebar data includes the unread total.
  const [user, items, newCount, sidebar, hasChosen] = await Promise.all([
    requireUser(),
    getFeedItems(supabase),
    getNewItemCount(supabase),
    getSidebarData(),
    hasChosenTopics(supabase),
  ]);

  const hasTopics = sidebar.categories.length > 0;
  // Guests see their own banner. Without topics, the empty feed asks instead.
  const showTopicsPrompt = !user.is_anonymous && hasTopics && !hasChosen;

  return (
    <FeedClient
      userId={user.id}
      initialItems={items}
      unreadCount={sidebar.totalUnread}
      newCount={newCount}
      loadedAt={loadedAt}
      emptyState={<EmptyFeed hasTopics={hasTopics} />}>
      {user.is_anonymous && <GuestBanner pendingEmail={user.new_email} />}

      {showTopicsPrompt && <TopicsPrompt />}
    </FeedClient>
  );
}
