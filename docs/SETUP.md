# Setup and deployment

This covers everything needed to run the site on a new or existing Supabase
project and put it online. No secret keys are needed anywhere: the app only
uses the project URL and the **publishable** key, which are public by design.
All security is enforced inside the database by Row Level Security (RLS).

> Never put the `service_role` / secret key in this project, in the host's
> environment variables, or in a GitHub secret. The app does not use it.

## 1. Supabase project

1. Create a project at supabase.com (the Free plan is enough to start).
2. Run the SQL migrations in `supabase/migrations` **in file-name order**,
   either with the Supabase CLI (`supabase db push`) or by pasting each file
   into Dashboard → SQL Editor:

   | File | What it does |
   | --- | --- |
   | `20261219000100_init_schema.sql` | Tables: categories, products, product photos, videos, gallery, promotions, site settings, admin users |
   | `20261219000200_security.sql` | RLS policies, the `is_admin()` check, the `media` storage bucket and its policies |
   | `20261219000300_seed.sql` | Starting departments and default site settings (no products) |
   | `20261220000100_catalog_upgrade.sql` | Subcategories, the nine departments, homepage/new/availability fields, product video link, the storage usage function |
   | `20261221000200_department_phone.sql` | Optional phone number per department |
   | `20261222000100_kids_department.sql` | Two more departments: Bolalar uchun mahsulotlar (children) and Qurilish mollari |

   All migrations are safe to re-run: they don't drop tables or delete data.

### Storage

The security migration creates one bucket, `media`:

- **Public read** (the website shows photos and videos by URL).
- Upload, replace, delete and listing are **admin-only** (RLS on `storage.objects`).
- **50 MB per file** (the Free plan maximum) — `file_size_limit = 52428800`.
- Allowed types: JPEG, PNG, WebP, AVIF images; MP4 and WebM videos.

The admin panel resizes photos in the browser before upload (a WebP up to
2000 px plus a 640 px thumbnail), so a typical product photo is 150–400 KB.

### Authentication

In Dashboard → Authentication:

1. **Sign In / Providers → Email**: keep enabled.
2. **Turn off "Allow new users to sign up"**. The site has no public
   registration, and with sign-ups off nobody can create an account. (Even if
   someone did create one, it would have no admin rights — see below — but
   there is no reason to allow it.)
3. URL Configuration → Site URL: set it to the live website address.

## 2. Create the first admin (securely)

Being signed in is not enough to manage the site: a user is an admin only if
their id is in the `admin_users` table, and that table can only be changed
with SQL by the project owner, never from the website.

1. Dashboard → Authentication → Users → **Add user → Create new user**.
   Enter the owner's email and a strong password, and tick **Auto Confirm User**.
2. Dashboard → SQL Editor, run (with the real email):

   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'owner@example.com';
   ```

3. Sign in at `https://<your-site>/admin`.

To remove someone's admin access: `delete from public.admin_users where user_id = (select id from auth.users where email = '...');`
To change a password: Dashboard → Authentication → Users → the user → Send password recovery, or set it there.

## 3. Environment variables

Copy `.env.example` to `.env.local` for local development and add the same
variables on the host:

| Variable | Required | Value |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | yes | Dashboard → Project Settings → API: Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | yes | Dashboard → Project Settings → API Keys: publishable key (`sb_publishable_…`) |
| `STORAGE_LIMIT_MB` | no | File storage limit shown on the admin storage meter. Default `1024` (Free plan) |
| `DATABASE_LIMIT_MB` | no | Database limit for the same meter. Default `500` (Free plan) |

If the project moves to Supabase Pro, set `STORAGE_LIMIT_MB=100000` and
`DATABASE_LIMIT_MB=8000` so the meter shows the new limits.

## 4. Deploy

The app is a standard Next.js app and runs on any Next.js host.

**Netlify (recommended for the free start; its free plan allows commercial sites):**

1. Netlify → Add new site → Import from Git → choose this repository.
2. Build settings are detected automatically (build `npm run build`).
3. Site configuration → Environment variables: add the variables above.
4. Deploy, then Domain management → add the shop's domain.

**Vercel:** the same steps (Add New → Project → import the repository → add the
variables). Note that Vercel's free Hobby plan is for non-commercial use; a
business site needs the Pro plan.

After the first deploy, set Supabase Authentication → URL Configuration →
Site URL to the live address.

Public pages are cached and refreshed at least once an hour; every change made
in the admin panel refreshes them immediately.

## 5. Keep the free Supabase project awake

Supabase pauses Free projects after 7 days without activity. The workflow
`.github/workflows/supabase-keepalive.yml` makes one tiny read of the public
category list every 3 days so that never happens.

Set it up once in GitHub → the repository → Settings → Secrets and variables →
Actions → **New repository secret**:

- `SUPABASE_URL` — the project URL
- `SUPABASE_PUBLISHABLE_KEY` — the publishable key

Then Actions → "Supabase keep-alive" → **Run workflow** once to check it is
green. GitHub disables scheduled workflows in repositories with no commits for
60 days; if that happens it sends an email, and one click on "Enable workflow"
turns it back on.

## 6. Checks

```bash
npx next typegen && npx tsc --noEmit
npm run lint
npm run build
```

## Google

`/sitemap.xml` lists every published page and `/robots.txt` points to it; both
update by themselves. To make Google visit sooner, add the site in Google Search
Console and submit `sitemap.xml`. When the shop gets its own domain, set
`NEXT_PUBLIC_SITE_URL` (for example `https://example.uz`) at the host and
redeploy, so search engines are told the new address.

Yandex and Bing accept a direct notice (IndexNow). The file `public/854628be06ddc27a663fa0310d48195b.txt` proves
the notice is ours (it is public by design). To send one, open:
`https://yandex.com/indexnow?url=https://optom-market.netlify.app/&key=854628be06ddc27a663fa0310d48195b`
