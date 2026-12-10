-- Expose only active services and the columns required by the public catalogue.
create policy "public read active services" on public.services for select to anon, authenticated using (active);
revoke select on public.services from anon;
grant select (id, name, description, price_vnd, sale_price_vnd, duration_minutes, active, sort_order) on public.services to anon;
