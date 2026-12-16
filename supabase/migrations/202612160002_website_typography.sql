-- Typography settings per editable website text block.
alter table public.website_content add column if not exists typography jsonb not null default '{}'::jsonb;
