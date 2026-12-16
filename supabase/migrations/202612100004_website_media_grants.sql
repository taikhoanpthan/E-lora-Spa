-- Table privileges complement the RLS policies; they do not bypass them.
grant select on public.user_roles to authenticated;
grant select on public.website_media to anon, authenticated;
grant insert, update, delete on public.website_media to authenticated;
