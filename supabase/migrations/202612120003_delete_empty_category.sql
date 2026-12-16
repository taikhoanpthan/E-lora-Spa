-- Categories with services, including archived services, retain their history.
create or replace function public.delete_empty_service_category(target_org uuid, target_category uuid)
returns text language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or not public.can_manage_website(target_org) then
    raise exception 'Permission denied' using errcode = '42501';
  end if;
  perform 1 from public.service_categories c join public.branches b on b.id = c.branch_id
    where c.id = target_category and b.organization_id = target_org for update of c;
  if not found then return 'not_found'; end if;
  if exists (select 1 from public.services where category_id = target_category) then return 'not_empty'; end if;
  delete from public.service_categories where id = target_category;
  return 'deleted';
end $$;
revoke all on function public.delete_empty_service_category(uuid, uuid) from public;
grant execute on function public.delete_empty_service_category(uuid, uuid) to authenticated;
