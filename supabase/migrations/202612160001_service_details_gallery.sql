-- Extra content and image gallery for public service pages.
create table public.service_details (
  service_id uuid primary key references public.services(id) on delete cascade,
  body text not null default '' check (length(body) <= 12000)
);
create table public.service_gallery (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references public.services(id) on delete cascade,
  image_url text not null check (length(image_url) <= 2048 and image_url ~ '^https://'),
  created_at timestamptz not null default now()
);
alter table public.service_details enable row level security;
alter table public.service_gallery enable row level security;
grant select on public.service_details, public.service_gallery to anon, authenticated;
grant insert, update, delete on public.service_details, public.service_gallery to authenticated;
create or replace function public.is_public_service(target_service uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.services s join public.service_categories c on c.id = s.category_id where s.id = target_service and s.active and s.deleted_at is null and c.active)
$$;
revoke all on function public.is_public_service(uuid) from public;
grant execute on function public.is_public_service(uuid) to anon, authenticated;
create policy "public read service details" on public.service_details for select to anon, authenticated using (public.is_public_service(service_id));
create policy "public read service gallery" on public.service_gallery for select to anon, authenticated using (public.is_public_service(service_id));
create policy "managers manage service details" on public.service_details for all to authenticated using (exists (select 1 from public.services s join public.service_categories c on c.id = s.category_id join public.branches b on b.id = c.branch_id where s.id = service_id and public.can_manage_website(b.organization_id))) with check (exists (select 1 from public.services s join public.service_categories c on c.id = s.category_id join public.branches b on b.id = c.branch_id where s.id = service_id and public.can_manage_website(b.organization_id)));
create policy "managers manage service gallery" on public.service_gallery for all to authenticated using (exists (select 1 from public.services s join public.service_categories c on c.id = s.category_id join public.branches b on b.id = c.branch_id where s.id = service_id and public.can_manage_website(b.organization_id))) with check (exists (select 1 from public.services s join public.service_categories c on c.id = s.category_id join public.branches b on b.id = c.branch_id where s.id = service_id and public.can_manage_website(b.organization_id)));

