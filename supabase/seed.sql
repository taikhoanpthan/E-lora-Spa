-- Run only in a development Supabase project. Demo records intentionally live in seed, never application code.
insert into public.organizations (id,name) values ('00000000-0000-0000-0000-000000000001','Elora Demo') on conflict do nothing;
insert into public.branches (id,organization_id,name,address,phone) values ('00000000-0000-0000-0000-000000000010','00000000-0000-0000-0000-000000000001','Elora Quận 1','TP. Hồ Chí Minh','0900000000') on conflict do nothing;
insert into public.service_categories (id,branch_id,name,slug) values ('00000000-0000-0000-0000-000000000020','00000000-0000-0000-0000-000000000010','Chăm sóc da','cham-soc-da') on conflict do nothing;
insert into public.services (category_id,name,slug,price_vnd,duration_minutes) values ('00000000-0000-0000-0000-000000000020','Chăm sóc da cơ bản','cham-soc-da-co-ban',450000,60) on conflict do nothing;
