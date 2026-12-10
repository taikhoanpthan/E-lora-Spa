# Repository instructions

- User-facing strings are Vietnamese; source identifiers and technical documents are English.
- Treat Supabase migration files as append-only once deployed.
- Implement authorization in RLS and server-side code; frontend navigation is not authorization.
- Keep money in integer VND, timestamps as `timestamptz`, and display time in `Asia/Ho_Chi_Minh`.
- Demo data belongs exclusively in `supabase/seed.sql`.
- Before marking a module complete, run typecheck, lint, tests and build when tooling is installed.
