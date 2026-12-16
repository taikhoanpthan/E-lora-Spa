-- Only website managers may delete reviews belonging to their organization.
grant delete on public.website_reviews to authenticated;
create policy "managers delete reviews" on public.website_reviews
  for delete to authenticated using (public.can_manage_website(organization_id));
