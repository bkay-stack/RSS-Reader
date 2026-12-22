-- New follows start with 10 articles, then grow as the scheduled fetch adds more.


-- When this follow started. Null = show everything (all follows made before this).
alter table user_feeds add column show_since timestamptz;
alter table user_feeds alter column show_since set default now();

-- The older articles this follow started with.
alter table user_feeds add column starter_item_ids uuid[] not null default '{}';


-- Picks 10 recent articles for the feeds just followed.
-- Takes turns between topics, then between the feeds in each topic.
-- Security definer: it must see articles the user can't see yet.
create function pick_starter_articles()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  with by_feed as (
    select nf.user_id, nf.feed_id, nf.category_id, a.id, a.published_at, a.feed_turn
    from new_follows nf
    cross join lateral (
      select fi.id, fi.published_at,
             row_number() over (order by fi.published_at desc nulls last, fi.id) as feed_turn
      from feed_items fi
      where fi.feed_id = nf.feed_id
      order by fi.published_at desc nulls last, fi.id
      limit 10
    ) a
  ),
  by_topic as (
    select *, row_number() over (
      partition by user_id, category_id
      order by feed_turn, published_at desc nulls last, id
    ) as topic_turn
    from by_feed
  ),
  by_user as (
    select *, row_number() over (
      partition by user_id
      order by topic_turn, published_at desc nulls last, id
    ) as pick
    from by_topic
  ),
  picked as (
    select user_id, feed_id, array_agg(id) as ids
    from by_user
    where pick <= 10
    group by user_id, feed_id
  )
  update user_feeds uf
  set starter_item_ids = picked.ids
  from picked
  where uf.user_id = picked.user_id
    and uf.feed_id = picked.feed_id;

  return null;
end;
$$;

revoke execute on function pick_starter_articles() from public, anon, authenticated;

-- Runs once per save, and only for feeds the user wasn't following yet.
create trigger pick_starter_articles
  after insert on user_feeds
  referencing new table as new_follows
  for each statement execute function pick_starter_articles();


-- You see an article if you follow its feed, and it's a starter or arrived later.
-- The list, counts, search and "mark all read" all go through this rule.
-- The 7 days stop a feed's old archive from flooding in on its first fetch.
alter policy "Users can view items from subscribed feeds" on feed_items
  using (
    exists (
      select 1 from user_feeds uf
      where uf.feed_id = feed_items.feed_id
        and uf.user_id = (select auth.uid())
        and (
          uf.show_since is null
          or feed_items.id = any (uf.starter_item_ids)
          or (
            feed_items.fetched_at > uf.show_since
            and coalesce(feed_items.published_at, feed_items.fetched_at)
              > uf.show_since - interval '7 days'
          )
        )
    )
  );
