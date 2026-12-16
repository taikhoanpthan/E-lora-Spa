# Progress

## Service archive

Added a reversible service archive (`deleted_at`) with an owner/manager-only database function. Public catalogue policies and both booking functions exclude archived services; booking submission locks the service row to coordinate with archiving. Restoration preserves the previous active/hidden status and history. The migration `202612120001_service_soft_delete.sql` must be applied after prior migrations. Automated app checks do not substitute for live Supabase permission, restore and concurrency tests; these remain pending.

## Compact service administration and warmer theme

Service administration now keeps service creation and branch/category setup in collapsible sections, with the service table prioritized. Applied a light warm-brown palette across public and admin pages. TypeScript, build, targeted lint and existing unit tests passed; authenticated admin and responsive visual checks are still pending.

## Review, media and typography refinement

Added a responsive customer-review carousel using only published reviews, a grouped image-management interface with local previews, pending and broken-image states, and Vietnamese-capable system font fallbacks. TypeScript, build, lint (with existing image warnings), and four unit tests passed. Authenticated upload and visual verification with real review data remain pending.

## Visual refresh

Added a Google Maps contact section and a separate careers page. The user's supplied contact and recruitment details are configured locally in `.env.local` as fallbacks; administrators can save them in website content to persist them in Supabase. Google Maps returned several nearby results, so the exact pin still needs confirmation. The embedded map and recruitment text were inspected in the local browser; authenticated CMS save and mobile visual checks are pending.

The home hero now supports three admin-managed banner slots and an accessible, pausable slideshow; the introduction remains independently managed. Apply `202612110006_hero_slides.sql` before saving extra banner slots. Two AI-generated illustrative images are available only in development when `ELORA_PREVIEW_IMAGES=true` and there are no saved images for that placement; they are not images of the real spa. Existing saved media takes precedence. Preview images are local assets and are not uploaded to Supabase.

Updated public home, booking and service styling and added a responsive admin navigation and dashboard. Dashboard request counts query Supabase and show an unavailable state on errors. The public home was inspected in a desktop browser; remote Supabase images did not load in the preview environment. Admin authenticated and mobile visual checks are pending.

## 2026-12-11 — Simple website and booking requests

Implemented a minimal public booking-request form, admin request list/status and per-request customer details, editable website copy/contact/recruitment, and admin-managed published reviews. The request is not a reservation; staff must check availability and contact the customer before confirming. Added database RLS and a restricted submission function with a per-phone submission limit. Migration `202612110004_simple_website.sql` must be applied after earlier migrations. Pending: live Supabase migration and end-to-end authorization/concurrency checks, IP-based abuse protection, consent/privacy workflow, independent customer profiles, automatic booking conflict checks, and full CMS coverage. Do not treat this as production-ready.

## 2026-12-10 — Phase 1 started

Completed: Next.js/TypeScript project manifest, shared visual tokens, public home shell, responsive admin shell, Supabase core migration, development seed, environment template, architecture/business/design documentation, and public SEO baseline (robots/sitemap).

In progress: authentication, full RLS policy matrix, reusable component system, public CMS pages and transactional booking engine.

Not started: the booking wizard, calendar operations, POS, inventory, packages, promotions, finance, reports, realtime, PWA and automated test implementation.

Blockers: this computer has Node.js `v24.22.3` but `npm`/`npx` are not installed or on PATH. Supabase credentials/project access were not provided. Therefore dependency installation, migration execution, lint/typecheck/tests/build and live database verification have not been run.

## Public interface update

The home page has been restyled around the supplied spa reference. A database-backed public service catalogue and name search have been added with loading failure and empty states. Apply the additional public catalogue migration before use. These changes have not been verified against a live Supabase project. Booking, authentication and ERP workflows remain incomplete; the application is not ready for production.

## Website image administration

## Service management and motion

Service image upload, replacement, removal from a service, and public display have been added. `202612110003_service_images.sql` must be applied before use. Replaced or removed images remain in the public website-media bucket; no storage objects are deleted automatically. Live authenticated upload/RLS tests are pending.

Added admin screens and server actions to create branches and categories, and create, edit and hide services. A new migration adds role-scoped database policies and grants; it must be applied before these actions work. The public catalogue shows active services. Added entrance and scroll animations with reduced-motion support. Build and TypeScript checks passed; live authenticated database and responsive visual tests have not been run. Service images, service deletion, the complete service specification and other ERP modules remain unfinished.

The introduction now supports three managed image slots and a slideshow. Apply `202612110001_intro_slides.sql` before saving the two new slots; the original image is preserved. The hero uses the managed banner within a centered, darkened layout inspired by the supplied reference. Visual and authenticated upload testing remain outstanding.

Added Supabase password login and owner/manager gating for admin, and a website image screen for the home hero and introduction. Images are validated and converted to WebP before upload; public display reads selected paths from the database. The migration, storage policies, login and upload workflow require verification against a configured Supabase project. Other ERP modules and a comprehensive security audit remain incomplete. See `docs/DEPLOYMENT.md` for bootstrap instructions.

Technical decisions: integer VND monetary values; `timestamptz` stored data; `Asia/Ho_Chi_Minh` display timezone; UUID keys; branch scope from the first migration.
