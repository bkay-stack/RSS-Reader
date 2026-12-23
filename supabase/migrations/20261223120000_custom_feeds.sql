-- Sources that users add themselves.
-- Safe to run more than once.

-- True for sources a user added. The built-in ones stay false.
alter table feeds add column if not exists is_custom boolean not null default false;

-- Everyone signed in still sees the built-in sources. An added one can have a private
-- address, so only people who follow it, or saved one of its articles, can see it.
alter policy "Authenticated users can view feeds" on feeds
  using (
    (select auth.role()) = 'authenticated'
    and (
      not is_custom
      or exists (
        select 1 from user_feeds uf
        where uf.feed_id = feeds.id
          and uf.user_id = (select auth.uid())
      )
      or exists (
        select 1 from feed_items fi
        join user_item_state s on s.item_id = fi.id
        where fi.feed_id = feeds.id
          and s.user_id = (select auth.uid())
          and s.is_saved
      )
    )
  );
