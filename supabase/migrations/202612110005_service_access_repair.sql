-- Reconcile missing service-management privileges without replacing existing policies.
-- Run after the foundation and website-media migrations.
alter table public.service_categories enable row level security;
grant select, insert on public.branches to authenticated;
grant select, insert, update on public.service_categories to authenticated;
grant select, insert, update on public.services to authenticated;
do $$
begin
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='branches' and policyname='members read branches') then
    execute 'create policy "members read branches" on public.branches for select to authenticated using (public.is_org_member(organization_id))';
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='branches' and policyname='managers create branches') then
    execute 'create policy "managers create branches" on public.branches for insert to authenticated with check (public.can_manage_website(organization_id))';
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='service_categories' and policyname='managers read categories') then
    execute 'create policy "managers read categories" on public.service_categories for select to authenticated using (exists (select 1 from public.branches b where b.id = branch_id and public.can_manage_website(b.organization_id)))';
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='service_categories' and policyname='managers create categories') then
    execute 'create policy "managers create categories" on public.service_categories for insert to authenticated with check (exists (select 1 from public.branches b where b.id = branch_id and public.can_manage_website(b.organization_id)))';
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='service_categories' and policyname='managers update categories') then
    execute 'create policy "managers update categories" on public.service_categories for update to authenticated using (exists (select 1 from public.branches b where b.id = branch_id and public.can_manage_website(b.organization_id))) with check (exists (select 1 from public.branches b where b.id = branch_id and public.can_manage_website(b.organization_id)))';
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='services' and policyname='managers read services') then
    execute 'create policy "managers read services" on public.services for select to authenticated using (exists (select 1 from public.service_categories c join public.branches b on b.id = c.branch_id where c.id = category_id and public.can_manage_website(b.organization_id)))';
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='services' and policyname='managers create services') then
    execute 'create policy "managers create services" on public.services for insert to authenticated with check (exists (select 1 from public.service_categories c join public.branches b on b.id = c.branch_id where c.id = category_id and public.can_manage_website(b.organization_id)))';
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='services' and policyname='managers update services') then
    execute 'create policy "managers update services" on public.services for update to authenticated using (exists (select 1 from public.service_categories c join public.branches b on b.id = c.branch_id where c.id = category_id and public.can_manage_website(b.organization_id))) with check (exists (select 1 from public.service_categories c join public.branches b on b.id = c.branch_id where c.id = category_id and public.can_manage_website(b.organization_id)))';
  end if;
end $$;
