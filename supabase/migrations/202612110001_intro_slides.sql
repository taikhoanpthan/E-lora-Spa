-- Keep existing intro image and add two optional slots without altering stored files.
alter table public.website_media drop constraint if exists website_media_placement_check;
alter table public.website_media add constraint website_media_placement_check
  check (placement in ('home_hero', 'home_intro', 'home_intro_2', 'home_intro_3'));
