-- Guests can't star sources or save articles. The app hides the buttons, but anyone
-- can call the database directly, so it has to refuse them too.
-- Safe to run more than once. Deletes nothing: stars and saved articles that guests
-- already have stay in the database, and show again if they sign up.

-- Triggers, not security rules: a rule checks the whole row, so a guest who already
-- saved an article could no longer mark it as read.

-- Security definer: whether someone is a guest is in auth.users. That's right from the
-- moment they sign up, while their sign-in token can say "guest" for another hour.
create or replace function refuse_guest()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (
    select 1 from auth.users u
    where u.id = (select auth.uid()) and u.is_anonymous
  ) then
    raise exception 'Guests need an account for this.' using errcode = '42501';
  end if;
  return new;
end;
$$;

revoke execute on function refuse_guest() from public, anon, authenticated;

-- "when" means the check only runs for a new star or save, not for read marks.
drop trigger if exists no_guest_save_insert on user_item_state;
create trigger no_guest_save_insert
  before insert on user_item_state
  for each row when (new.is_saved)
  execute function refuse_guest();

drop trigger if exists no_guest_save_update on user_item_state;
create trigger no_guest_save_update
  before update on user_item_state
  for each row when (new.is_saved and not old.is_saved)
  execute function refuse_guest();

drop trigger if exists no_guest_star_insert on user_feeds;
create trigger no_guest_star_insert
  before insert on user_feeds
  for each row when (new.starred_at is not null)
  execute function refuse_guest();

drop trigger if exists no_guest_star_update on user_feeds;
create trigger no_guest_star_update
  before update on user_feeds
  for each row when (new.starred_at is not null and old.starred_at is null)
  execute function refuse_guest();
