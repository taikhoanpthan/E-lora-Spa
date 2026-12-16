-- Public images are stored in the existing website-media bucket.
-- RLS for services and storage continues to govern mutations.
alter table public.services add column if not exists image_path text;
grant select (image_path) on public.services to anon;
