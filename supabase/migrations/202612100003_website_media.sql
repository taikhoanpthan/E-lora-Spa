-- Website assets are public; writes require an owner/manager membership.
alter table public.user_roles enable row level security;
create policy "users can read own roles" on public.user_roles for select to authenticated using (user_id = auth.uid());

create or replace function public.can_manage_website(target_org uuid)
returns boolean language sql stable security definer set search_path = public
as $$ select exists(select 1 from public.user_roles where user_id = auth.uid() and organization_id = target_org and role in ('OWNER', 'MANAGER')) $$;
revoke all on function public.can_manage_website(uuid) from public;
grant execute on function public.can_manage_website(uuid) to authenticated;

create table public.website_media (
  organization_id uuid not null references public.organizations(id),
  placement text not null check (placement in ('home_hero', 'home_intro')),
  storage_path text not null check (storage_path like organization_id::text || '/%'),
  alt_text text not null default '',
  updated_at timestamptz not null default now(),
  primary key (organization_id, placement)
);
alter table public.website_media enable row level security;
create policy "public read website media" on public.website_media for select to anon, authenticated using (true);
create policy "managers insert website media" on public.website_media for insert to authenticated with check (public.can_manage_website(organization_id));
create policy "managers update website media" on public.website_media for update to authenticated using (public.can_manage_website(organization_id)) with check (public.can_manage_website(organization_id));
create policy "managers delete website media" on public.website_media for delete to authenticated using (public.can_manage_website(organization_id));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('website-media', 'website-media', true, 5242880, array['image/jpeg','image/png','image/webp']) on conflict (id) do nothing;
create policy "public read website assets" on storage.objects for select to anon, authenticated using (bucket_id = 'website-media');
create policy "managers upload website assets" on storage.objects for insert to authenticated with check (bucket_id = 'website-media' and public.can_manage_website((storage.foldername(name))[1]::uuid));
