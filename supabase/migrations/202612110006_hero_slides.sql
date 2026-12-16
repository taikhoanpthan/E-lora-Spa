-- Preserve all existing image placements and enable two optional hero slides.
alter table public.website_media drop constraint if exists website_media_placement_check;
alter table public.website_media add constraint website_media_placement_check
  check (placement in ('home_hero', 'home_hero_2', 'home_hero_3', 'home_intro', 'home_intro_2', 'home_intro_3'));
