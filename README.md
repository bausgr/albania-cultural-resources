# Cultural Resources of Albania

A public, read-only website in Greek (`/el`) and Albanian (`/sq`) about monuments, places and traditions of Albania. It rebuilds an older CD-ROM.

Stack: Nuxt 4, Prisma 7 with PostgreSQL, Tailwind CSS 4, Leaflet with OpenStreetMap tiles. Node 22.

## Local setup

1. `npm install`
2. Create a role and a database in the locally installed PostgreSQL:
   `createuser -h localhost -U postgres --createdb --pwprompt albania`
   `createdb -h localhost -U postgres -O albania albania`
3. Set `DATABASE_URL` and `DIRECT_URL` in `.env` (see `.env.example`), for example `postgresql://albania:<password>@localhost:5432/albania`.
4. `npm run db:migrate` then `npm run db:seed`
5. `npm run dev`

## Site address and remote databases

Set `NUXT_PUBLIC_SITE_URL` before building: the canonical and language links and `/sitemap.xml` use it. The seed replaces all content, so for a database that is not on this machine it asks for `SEED_CONFIRM=<database host>`.

## Checks

`npm run lint`, `npm run typecheck`, `npm test`, then `npm run build` and `npm run test:e2e` (needs the seeded database, and `npx playwright install chromium` once).

## Content

`data/content.json` is the content; `npm run db:seed` replaces the database content with it. It was converted from the old CD-ROM database; `data/changes.md` lists every correction made then. The photos are in `public/photos/`; `npm test` checks that none is missing. The server keeps the content in memory for ten minutes, and keeps serving it if a reload fails.
