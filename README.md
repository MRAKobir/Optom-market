# Optom Market — homepage

Homepage for a general merchandise market in Uzbekistan (Uzbek and Russian).
Next.js 16, TypeScript, Tailwind CSS. No backend, database, cart or payments.

## Run locally

```bash
npm install
npm run dev     # http://localhost:3000
```

## Edit content

- `src/lib/i18n.ts` — all page text (UZ / RU)
- `src/lib/catalog.ts` — demo products and prices
- `public/images/` — photos (storefront and shelf photos are the shop's own)
- Contact details (Telegram, phone, address, hours) are placeholders in `i18n.ts`

## Static export

`./scripts/export-static.sh` builds a plain static copy into `./out`.
