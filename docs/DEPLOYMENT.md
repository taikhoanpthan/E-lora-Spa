# Deploy Elora to Vercel while keeping local development

The Vercel deployment and `npm run dev` are independent application processes. Local changes appear at `http://localhost:3000` immediately; they reach Vercel only after a new deployment from the intended Git revision. If both use the same Supabase project and organization ID, they read and modify the same live bookings, website content, services, and images. Use a separate development Supabase project to isolate data.

## Before deploying

- Install Node.js 20 or later and run `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`.
- Review and commit all intended files, including untracked files and new migrations; do not commit `.env.local` or other credentials. Vercel Git deployments build the selected committed revision, not uncommitted workstation files.
- Confirm that the target Supabase project already has the required migrations, in order. Do not rerun migrations blindly on an existing project; compare the applied schema and migration history first. Never run `supabase/seed.sql` on production.
- The existing media upload forms send files through Next.js Server Actions. Vercel Functions normally accept request bodies only up to 4.5 MB, including form overhead. One image near 5 MB or several images submitted together may fail with HTTP 413. Until uploads are moved directly to Supabase Storage, use smaller images and add gallery images one at a time in admin. Increasing `serverActions.bodySizeLimit` does not override Vercel's platform limit.

## Create the Vercel project

1. In Vercel, import `taikhoanpthan/E-lora-Spa` from GitHub and choose the intended branch. Framework preset: Next.js. Project root: repository root. Keep Vercel's default build command (`npm run build`), install command, and output settings.
2. Under Project Settings → Environment Variables, configure the following for Production. Use the corresponding values from the intended Supabase project and organization; do not publish secret keys.

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key (or use `NEXT_PUBLIC_SUPABASE_ANON_KEY` instead) |
| `NEXT_PUBLIC_WEBSITE_ORGANIZATION_ID` | Organization UUID associated with the website and administrator |
| `NEXT_PUBLIC_APP_URL` | Public production URL including `https://`, without a trailing slash; set after the final domain is known |
| `ELORA_CONTACT_ADDRESS` | Optional fallback contact address |
| `ELORA_CONTACT_PHONE` | Optional fallback phone number |
| `ELORA_RECRUITMENT` | Optional fallback recruitment text |

Do not enter a service-role or secret key as a `NEXT_PUBLIC_` variable. The Supabase website content can override the optional fallback contact values.

3. Deploy. After adding or changing environment variables, redeploy: existing deployments do not pick up changes automatically. Preview builds need their own environment settings if used.
4. In Supabase Authentication → URL Configuration, set Site URL to the production URL. If email confirmation, recovery, or OAuth redirects are used, add the appropriate production and local callback URLs; local development can remain in the allow list. The current admin uses email/password.
5. Visit the production site and check the homepage, service images/details, booking page, and `/login`. Log in with the existing authorized owner/manager; verify that admin data belongs to the intended organization. Confirm `robots.txt` and `sitemap.xml` use the production host.

## Continue locally

Keep `.env.local` private and run `npm run dev`. It can use the same Supabase project as production if shared live data is intended. Changes to local code do not update Vercel until committed and deployed. Development and production builds use `.next-dev` and `.next`, respectively; avoid deleting either while its process is running.

References: https://vercel.com/docs/environment-variables/managing-environment-variables and https://supabase.com/docs/guides/auth/redirect-urls and https://vercel.com/docs/functions/limitations.
