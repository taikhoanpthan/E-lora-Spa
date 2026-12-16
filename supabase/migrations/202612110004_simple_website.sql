-- Simple public website and booking requests. Requests do not reserve a time slot.
create table public.website_content (
 organization_id uuid primary key references public.organizations(id),
 hero_title text not null default '', hero_description text not null default '',
 about_title text not null default '', about_description text not null default '',
 why_choose text not null default '', recruitment text not null default '',
 contact_phone text not null default '', contact_email text not null default '',
 contact_address text not null default '', footer_text text not null default '',
 updated_at timestamptz not null default now()
);
alter table public.website_content enable row level security;
grant select on public.website_content to anon, authenticated;
grant insert, update on public.website_content to authenticated;
create policy "public read content" on public.website_content for select to anon, authenticated using (true);
create policy "managers insert content" on public.website_content for insert to authenticated with check (public.can_manage_website(organization_id));
create policy "managers update content" on public.website_content for update to authenticated using (public.can_manage_website(organization_id)) with check (public.can_manage_website(organization_id));

create table public.website_reviews (
 id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id),
 author_name text not null check (length(trim(author_name)) between 1 and 120),
 body text not null check (length(trim(body)) between 1 and 1000),
 published boolean not null default false, created_at timestamptz not null default now()
);
alter table public.website_reviews enable row level security;
grant select on public.website_reviews to anon, authenticated;
grant insert, update on public.website_reviews to authenticated;
create policy "public read published reviews" on public.website_reviews for select to anon, authenticated using (published);
create policy "managers read reviews" on public.website_reviews for select to authenticated using (public.can_manage_website(organization_id));
create policy "managers insert reviews" on public.website_reviews for insert to authenticated with check (public.can_manage_website(organization_id));
create policy "managers update reviews" on public.website_reviews for update to authenticated using (public.can_manage_website(organization_id)) with check (public.can_manage_website(organization_id));

create table public.booking_requests (
 id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id),
 service_id uuid not null references public.services(id), service_name text not null,
 customer_name text not null, phone text not null, email text, notes text,
 requested_at timestamptz not null, status text not null default 'PENDING' check(status in ('PENDING','CONFIRMED','CANCELLED','COMPLETED')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index booking_requests_org_created_idx on public.booking_requests(organization_id,created_at desc);
alter table public.booking_requests enable row level security;
grant select, update on public.booking_requests to authenticated;
create policy "managers read booking requests" on public.booking_requests for select to authenticated using (public.can_manage_website(organization_id));
create policy "managers update booking requests" on public.booking_requests for update to authenticated using (public.can_manage_website(organization_id)) with check (public.can_manage_website(organization_id));

create function public.public_booking_services(target_org uuid)
returns table(id uuid, name text, duration_minutes integer, price_vnd bigint)
language sql stable security definer set search_path = public as $$
 select s.id,s.name,s.duration_minutes,coalesce(s.sale_price_vnd,s.price_vnd)
 from public.services s join public.service_categories c on c.id=s.category_id
 join public.branches b on b.id=c.branch_id
 where b.organization_id=target_org and s.active and c.active order by s.sort_order,s.name
$$;
revoke all on function public.public_booking_services(uuid) from public;
grant execute on function public.public_booking_services(uuid) to anon, authenticated;

create function public.submit_booking_request(target_org uuid, target_service uuid, customer_name text, customer_phone text, customer_email text, customer_notes text, requested_time timestamptz)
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
 join public.branches b on b.id=c.branch_id where s.id=target_service and s.active and c.active and b.organization_id=target_org;
 if selected_service is null then raise exception 'Service unavailable' using errcode='22023'; end if;
 -- Bound repeated submissions per phone and organization; this is not a substitute
 -- for an edge-level IP rate limit or anti-abuse service before public launch.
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
