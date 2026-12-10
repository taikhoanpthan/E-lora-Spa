# Architecture

`src/app` contains public and protected route segments. Server components and server actions use Supabase; browser clients are limited to user-scoped Supabase access. PostgreSQL is the source of truth. RLS guards tenant data and role checks are repeated in server actions. Realtime subscriptions notify the ERP after committed appointment changes.

External notifications use an adapter interface. No provider is reported as sent without its credentials and a provider response.
