# Deployment

Create a Supabase project, apply reviewed migrations, create Storage buckets/policies, and set Vercel environment variables from `.env.example`. Use a server-only service role only in trusted server execution. Set the production URL, configure auth redirects, run database and app tests, then deploy. Admin routes must be `noindex`.

## Bootstrap website media administration

Apply all migrations in order to a development Supabase project, including `202612100003_website_media.sql` which creates the website-media bucket and access policies. Set the project URL, anon key, and `NEXT_PUBLIC_WEBSITE_ORGANIZATION_ID` to the intended organization UUID in `.env.local`; restart the app. Create a Supabase Auth user and a matching `profiles` row, then assign that user an `OWNER` or `MANAGER` row in `user_roles` for the same organization using the trusted Supabase SQL editor. Set up the organization first (the seed is for development only). Then log in at `/login` and upload images at `/admin/content`.

These images are publicly readable. Replacing an image leaves the previous object in Storage to avoid breaking concurrent readers; storage cleanup is a future administrative task. Do not upload private or sensitive photos.
