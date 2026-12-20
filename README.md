# Optom Market

Showcase website for a general-merchandise market in Uzbekistan (Uzbek and
Russian), with a private admin panel at `/admin` where the owner manages
products, photos, videos, categories, the homepage and contact details.

It is a showcase only: no cart, checkout, payments, customer accounts, orders,
delivery or warehouse stock.

- Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4
- Supabase: Postgres database, email/password auth, file storage

## Documentation

| Document | For |
| --- | --- |
| [docs/SETUP.md](docs/SETUP.md) | Developer: Supabase, environment variables, first admin, deployment, keep-alive |
| [docs/ADMIN-GUIDE.md](docs/ADMIN-GUIDE.md) | Shop owner: how to manage products, photos, videos and the homepage |
| [docs/LIMITS.md](docs/LIMITS.md) | Free plan storage and hosting limits, and what happens when they are reached |

## Run locally

```bash
cp .env.example .env.local   # fill in the two Supabase values
npm install
npm run dev                  # http://localhost:3000, admin at /admin
```

## Project layout

- `src/app/(site)` — public website (homepage, `/products`, `/products/<department>`, product pages, about, contact, gallery, promotions)
- `src/app/admin` — admin panel (login and protected pages)
- `src/lib/data.ts` — public data reads; `src/lib/admin/actions/*` — admin writes (server actions)
- `src/lib/i18n.ts`, `src/lib/admin/i18n.ts` — interface text in Uzbek and Russian
- `supabase/migrations` — the database schema, security rules and starting data, in order
