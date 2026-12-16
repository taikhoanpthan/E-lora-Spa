-- Archive services without deleting history; visibility and active state are separate.
alter table public.services add column if not exists deleted_at timestamptz;
grant select (deleted_at) on public.services to anon;
drop policy if exists "public read active services" on public.services;
create policy "public read active services" on public.services for select to anon, authenticated using (active and deleted_at is null);

create or replace function public.set_service_archived(target_org uuid, target_service uuid, archive boolean)
returns boolean language plpgsql security definer set search_path = public as $$
declare changed_id uuid;
begin
 if auth.uid() is null or not public.can_manage_website(target_org) then raise exception 'Not authorized' using errcode='42501'; end if;
 update public.services s set deleted_at = case when archive then now() else null end, updated_at = now()
 from public.service_categories c join public.branches b on b.id = c.branch_id
 where s.id = target_service and s.category_id = c.id and b.organization_id = target_org
   and ((archive and s.deleted_at is null) or (not archive and s.deleted_at is not null))
 returning s.id into changed_id;
 return changed_id is not null;
end $$;
revoke all on function public.set_service_archived(uuid,uuid,boolean) from public;
grant execute on function public.set_service_archived(uuid,uuid,boolean) to authenticated;

create or replace function public.public_booking_services(target_org uuid)
returns table(id uuid, name text, duration_minutes integer, price_vnd bigint)
language sql stable security definer set search_path = public as $$
 select s.id,s.name,s.duration_minutes,coalesce(s.sale_price_vnd,s.price_vnd)
 from public.services s join public.service_categories c on c.id=s.category_id
 join public.branches b on b.id=c.branch_id
 where b.organization_id=target_org and s.active and s.deleted_at is null and c.active order by s.sort_order,s.name
$$;
revoke all on function public.public_booking_services(uuid) from public;
grant execute on function public.public_booking_services(uuid) to anon, authenticated;

create or replace function public.submit_booking_request(target_org uuid, target_service uuid, customer_name text, customer_phone text, customer_email text, customer_notes text, requested_time timestamptz)
returns uuid language plpgsql security definer set search_path=public as $$
declare selected_service text; new_id uuid; normalized_phone text;
begin
 normalized_phone := regexp_replace(coalesce(customer_phone,''), '[^0-9+]', '', 'g');
 if length(trim(coalesce(customer_name,''))) not between 2 and 120 or length(coalesce(customer_phone,'')) > 24 or normalized_phone !~ '^(0[0-9]{9,10}|\+84[0-9]{9,10})$'
 or length(coalesce(customer_email,'')) > 254 or (coalesce(trim(customer_email),'') <> '' and trim(customer_email) !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$') or length(coalesce(customer_notes,'')) > 1000
 or requested_time is null or requested_time <= now() or requested_time > now() + interval '1 year' then
   raise exception 'Invalid booking request' using errcode='22023';
 end if;
 select s.name into selected_service from public.services s join public.service_categories c on c.id=s.category_id
 join public.branches b on b.id=c.branch_id where s.id=target_service and s.active and s.deleted_at is null and c.active and b.organization_id=target_org for share of s;
 if selected_service is null then raise exception 'Service unavailable' using errcode='22023'; end if;
 perform pg_advisory_xact_lock(hashtextextended(target_org::text || ':' || normalized_phone, 0));
 if (select count(*) from public.booking_requests where organization_id=target_org and phone=normalized_phone and created_at > now() - interval '10 minutes') >= 3 then
   raise exception 'Too many requests' using errcode='22023';
 end if;
 insert into public.booking_requests(organization_id,service_id,service_name,customer_name,phone,email,notes,requested_at)
 values(target_org,target_service,selected_service,trim(customer_name),normalized_phone,nullif(trim(customer_email),''),nullif(trim(customer_notes),''),requested_time) returning id into new_id;
 return new_id;
end $$;
revoke all on function public.submit_booking_request(uuid,uuid,text,text,text,text,timestamptz) from public;
grant execute on function public.submit_booking_request(uuid,uuid,text,text,text,text,timestamptz) to anon, authenticated;
