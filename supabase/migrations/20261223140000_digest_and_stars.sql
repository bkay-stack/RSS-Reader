-- The daily digest email, and starred sources.
-- Safe to run more than once.


-- STARRED SOURCES

-- When the user starred this source. Null = not starred.
alter table user_feeds add column if not exists starred_at timestamptz;

-- When the user last opened the Starred page.
alter table user_preferences add column if not exists starred_seen_at timestamptz;

-- The number on the star in the top bar: unread articles that arrived from starred
-- sources since the star was given and the page was last opened.
-- Runs as the signed-in user, so the security rules still apply.
create or replace function new_starred_count()
returns int
language sql
stable
set search_path = public
as $$
  select count(*)::int
  from user_feeds uf
  join feed_items fi on fi.feed_id = uf.feed_id
  left join user_preferences p on p.user_id = uf.user_id
  left join user_item_state s on s.item_id = fi.id and s.user_id = uf.user_id
  where uf.user_id = (select auth.uid())
    and uf.starred_at is not null
    and fi.fetched_at > greatest(uf.starred_at, p.starred_seen_at)
    and coalesce(s.is_read, false) = false;
$$;

revoke execute on function new_starred_count() from public, anon;
grant execute on function new_starred_count() to authenticated;


-- DAILY DIGEST EMAIL

create table if not exists digest_emails (
  user_id uuid primary key references auth.users(id) on delete cascade,
  is_on boolean not null default false,
  time_zone text not null default 'UTC',
  -- In the unsubscribe link, so it works without signing in.
  unsubscribe_token uuid not null unique default gen_random_uuid(),
  last_sent_at timestamptz
);

alter table digest_emails enable row level security;

drop policy if exists "Users can view own digest settings" on digest_emails;
create policy "Users can view own digest settings" on digest_emails
  for select using ((select auth.uid()) = user_id);
drop policy if exists "Users can insert own digest settings" on digest_emails;
create policy "Users can insert own digest settings" on digest_emails
  for insert with check ((select auth.uid()) = user_id);
drop policy if exists "Users can update own digest settings" on digest_emails;
create policy "Users can update own digest settings" on digest_emails
  for update using ((select auth.uid()) = user_id);

-- Users can only change the switch and the time zone. If they could change
-- last_sent_at, they could make us send them email after email.
revoke all on digest_emails from public, anon, authenticated;
grant select on digest_emails to authenticated;
grant insert (user_id, is_on, time_zone) on digest_emails to authenticated;
grant update (user_id, is_on, time_zone) on digest_emails to authenticated;
grant select, insert, update, delete on digest_emails to service_role;


-- Who to email now: switched on, a confirmed address, 6 in the morning or later where
-- they live, and nothing sent yet today. p_only_due = false skips the time checks.
-- Security definer: email addresses are in auth.users.
create or replace function digest_recipients(p_only_due boolean default true)
returns table (user_id uuid, email text, unsubscribe_token uuid, local_date date)
language sql
stable
security definer
set search_path = public
as $$
  with recipients as (
    select d.user_id, u.email::text as email, d.unsubscribe_token, d.last_sent_at,
           -- An unknown time zone counts as UTC, so one bad row can't stop the others.
           coalesce(
             (select z.name from pg_timezone_names z where z.name = d.time_zone),
             'UTC'
           ) as zone
    from digest_emails d
    join auth.users u on u.id = d.user_id
    where d.is_on
      and u.email_confirmed_at is not null
      and not u.is_anonymous
  )
  select r.user_id, r.email, r.unsubscribe_token, (now() at time zone r.zone)::date
  from recipients r
  where not p_only_due
     or (
       extract(hour from now() at time zone r.zone) >= 6
       and (
         r.last_sent_at is null
         or (r.last_sent_at at time zone r.zone)::date < (now() at time zone r.zone)::date
       )
     )
  order by r.last_sent_at nulls first;
$$;


-- One user's unread articles from the last 24 hours, up to 4 per source.
-- The job that sends emails isn't signed in as the user, so this repeats the rule
-- from 20261222010000_gradual_feeds.sql for which articles they can see.
create or replace function digest_articles(p_user_id uuid)
returns table (
  topic text, source text, site_url text,
  title text, url text, published_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select a.topic, a.source, a.site_url, a.title, a.url, a.published_at
  from (
    select coalesce(c.name, 'Uncategorized') as topic, c.sort_order,
           coalesce(uf.custom_title, f.title) as source, f.site_url,
           fi.title, fi.url, fi.published_at,
           row_number() over (
             partition by f.id order by fi.published_at desc, fi.id
           ) as feed_turn
    from user_feeds uf
    join feeds f on f.id = uf.feed_id
    join feed_items fi on fi.feed_id = f.id
    left join categories c on c.id = uf.category_id
    left join user_item_state s on s.item_id = fi.id and s.user_id = uf.user_id
    where uf.user_id = p_user_id
      and fi.published_at between now() - interval '24 hours' and now()
      and coalesce(s.is_read, false) = false
      and (
        uf.show_since is null
        or fi.id = any (uf.starter_item_ids)
        or fi.fetched_at > uf.show_since
      )
  ) a
  where a.feed_turn <= 4
  order by a.sort_order nulls last, a.topic, a.published_at desc;
$$;

-- Only the job that sends the emails may run these two.
revoke execute on function digest_recipients(boolean) from public, anon, authenticated;
revoke execute on function digest_articles(uuid) from public, anon, authenticated;
grant execute on function digest_recipients(boolean) to service_role;
grant execute on function digest_articles(uuid) to service_role;
