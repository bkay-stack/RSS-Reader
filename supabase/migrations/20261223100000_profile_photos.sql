-- Profile photos: one small private file per user, at "<user id>/photo.jpg".
-- The browser shrinks photos before uploading, so 1 MB is plenty.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profile-photos', 'profile-photos', false, 1048576, array['image/jpeg'])
on conflict (id) do nothing;

-- Safe to run twice: each rule is replaced, not duplicated.
drop policy if exists "Users can view own profile photo" on storage.objects;
drop policy if exists "Users can add own profile photo" on storage.objects;
drop policy if exists "Users can replace own profile photo" on storage.objects;
drop policy if exists "Users can delete own profile photo" on storage.objects;

create policy "Users can view own profile photo" on storage.objects
  for select to authenticated using (
    bucket_id = 'profile-photos'
    and name = (select auth.uid())::text || '/photo.jpg'
  );

-- Guests count as "authenticated" too, so adding and replacing rule them out.
create policy "Users can add own profile photo" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'profile-photos'
    and name = (select auth.uid())::text || '/photo.jpg'
    and (select (auth.jwt() ->> 'is_anonymous')::boolean) is false
  );

create policy "Users can replace own profile photo" on storage.objects
  for update to authenticated using (
    bucket_id = 'profile-photos'
    and name = (select auth.uid())::text || '/photo.jpg'
  ) with check (
    bucket_id = 'profile-photos'
    and name = (select auth.uid())::text || '/photo.jpg'
    and (select (auth.jwt() ->> 'is_anonymous')::boolean) is false
  );

create policy "Users can delete own profile photo" on storage.objects
  for delete to authenticated using (
    bucket_id = 'profile-photos'
    and name = (select auth.uid())::text || '/photo.jpg'
  );
