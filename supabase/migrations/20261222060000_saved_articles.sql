-- Saved articles stay readable, even after you drop their topic.
-- This adds to the existing "subscribed feeds" rule; it doesn't replace it.
create policy "Users can view articles they saved" on feed_items
  for select using (
    exists (
      select 1 from user_item_state s
      where s.item_id = feed_items.id
        and s.user_id = (select auth.uid())
        and s.is_saved
    )
  );
