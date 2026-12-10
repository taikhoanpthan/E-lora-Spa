# Progress

## 2026-12-10 — Phase 1 started

Completed: Next.js/TypeScript project manifest, shared visual tokens, public home shell, responsive admin shell, Supabase core migration, development seed, environment template, architecture/business/design documentation, and public SEO baseline (robots/sitemap).

In progress: authentication, full RLS policy matrix, reusable component system, public CMS pages and transactional booking engine.

Not started: the booking wizard, calendar operations, POS, inventory, packages, promotions, finance, reports, realtime, PWA and automated test implementation.

Blockers: this computer has Node.js `v24.22.3` but `npm`/`npx` are not installed or on PATH. Supabase credentials/project access were not provided. Therefore dependency installation, migration execution, lint/typecheck/tests/build and live database verification have not been run.

## Public interface update

The home page has been restyled around the supplied spa reference. A database-backed public service catalogue and name search have been added with loading failure and empty states. Apply the additional public catalogue migration before use. These changes have not been verified against a live Supabase project. Booking, authentication and ERP workflows remain incomplete; the application is not ready for production.

## Website image administration

Added Supabase password login and owner/manager gating for admin, and a website image screen for the home hero and introduction. Images are validated and converted to WebP before upload; public display reads selected paths from the database. The migration, storage policies, login and upload workflow require verification against a configured Supabase project. Other ERP modules and a comprehensive security audit remain incomplete. See `docs/DEPLOYMENT.md` for bootstrap instructions.

Technical decisions: integer VND monetary values; `timestamptz` stored data; `Asia/Ho_Chi_Minh` display timezone; UUID keys; branch scope from the first migration.
