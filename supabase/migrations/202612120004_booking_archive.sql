-- Archiving preserves customer and booking history for later restoration.
alter table public.booking_requests add column if not exists deleted_at timestamptz;
