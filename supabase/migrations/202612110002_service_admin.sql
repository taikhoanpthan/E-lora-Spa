-- Service management is restricted to the current organization's owner/manager.
alter table public.service_categories enable row level security;
grant select on public.branches to authenticated;
grant insert on public.branches to authenticated;
grant select, insert, update on public.service_categories to authenticated;
grant select, insert, update on public.services to authenticated;
create policy "managers create branches" on public.branches for insert to authenticated
  with check (public.can_manage_website(organization_id));
create policy "managers read categories" on public.service_categories for select to authenticated
  using (exists (select 1 from public.branches b where b.id = branch_id and public.can_manage_website(b.organization_id)));
create policy "managers create categories" on public.service_categories for insert to authenticated
  with check (exists (select 1 from public.branches b where b.id = branch_id and public.can_manage_website(b.organization_id)));
create policy "managers update categories" on public.service_categories for update to authenticated
  using (exists (select 1 from public.branches b where b.id = branch_id and public.can_manage_website(b.organization_id)))
  with check (exists (select 1 from public.branches b where b.id = branch_id and public.can_manage_website(b.organization_id)));
create policy "managers read services" on public.services for select to authenticated
  using (exists (select 1 from public.service_categories c join public.branches b on b.id = c.branch_id where c.id = category_id and public.can_manage_website(b.organization_id)));
create policy "managers create services" on public.services for insert to authenticated
  with check (exists (select 1 from public.service_categories c join public.branches b on b.id = c.branch_id where c.id = category_id and public.can_manage_website(b.organization_id)));
create policy "managers update services" on public.services for update to authenticated
  using (exists (select 1 from public.service_categories c join public.branches b on b.id = c.branch_id where c.id = category_id and public.can_manage_website(b.organization_id)))
  with check (exists (select 1 from public.service_categories c join public.branches b on b.id = c.branch_id where c.id = category_id and public.can_manage_website(b.organization_id)));
