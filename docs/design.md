# Rebuild "Cultural Resources of Albania" as a website

> Historical: written while the CD app still existed. Its files and the converter were removed on 2026-12-22.

## Context
The Server2Go CD app (PHP 5 + MySQL, `htdocs/albanian_cdrom/`) is obsolete. Goal: a normal public website with a new design, on Node.js and PostgreSQL. The CD app is the reference for content and features and stays untouched. The CD credits name Chris as its original programmer.

## Decisions (from Chris)
- Rights: client project, content cleared for publication.
- Public, read-only site. No admin panel, no users.
- Greek and Albanian.
- Real web map with a pin per monument.
- Design evolves the CD identity (castle-and-church logo, deep red about `#A32B27`).
- No audio.
- Fix obvious data errors and list every change.
- Vercel, no domain yet.

## Approaches
- **A (chosen): Nuxt + Prisma + PostgreSQL, cached pages.** Meets the PostgreSQL goal, allows an admin panel later. Needs databases for Preview and Production.
- B: content as files, fully pre-built. Simpler and cheaper, but drops PostgreSQL.
- Express + Vue SPA ruled out: a public site needs server rendering for search engines.

## What exists (checked)
- 11 categories, 16 subcategories, 122 monuments, 576 photos (mostly 530x397), periods, locations, metropolises. Two parallel MySQL dumps in `db_backups(25-6)/` with the same IDs.
- Monument 123 has a different period in the two dumps (blank vs. Medieval).
- Some lookup names are blank; location 22 is in Latin letters in the Greek data.
- "Music and dances" holds two text entries (IDs 111, 112); they stay as articles.
- Monuments have only a district (`loc_id`), no coordinates. Region pages `screen2a-l.php` have hotspots on scanned maps.
- Credits text is baked into images (`images/credits*.jpg`) and HTML (`screen5.php`, `screen6.php`).

## Design

### Pages (`/el/...` and `/sq/...`)
| Route | Content |
|---|---|
| `/` | Language choice, as on the CD |
| `/el` | Introduction, category tiles, link to the map |
| `/el/map` | Map with pins, filter by category; a list of the same monuments beside it (keyboard and screen-reader access) |
| `/el/categories/[slug]` | Monument list, filter by subcategory and district |
| `/el/monuments/[slug]` | Title, category, metropolis, period, district, description, photo gallery with captions, small map |
| `/el/credits` | Credits as real text, with partner logos |

The CD's three cascading dropdowns become the category page filters. No free-text search.

### Code
- New app in `web/`, with its own git repo (created at the first commit). The CD bundle and SQL dumps stay outside it.
- Nuxt 4, TypeScript strict, Tailwind, `@nuxtjs/i18n`, `nuxt-security`, Zod, Prisma 7. Check current docs (Context7) before using each.
- Schema: `Category`, `Subcategory`, `Period`, `Location`, `Metropolis`, `Monument` (with `lat`, `lng`, `coordPrecision`), `Photo`. Two fixed languages, so `titleEl`/`titleSq` style columns, no translation tables.
- Import in two steps: a converter reads both dumps into one reviewed JSON file (Zod-validated, with a change report); a seed script loads it into PostgreSQL. The seed can be run again safely.
- Read-only server routes, Zod on all parameters; pages cached (SWR/ISR) so builds do not need the database.
- Photos: web-ready copies in `web/public/`, never upscaled, shown at card and gallery sizes that suit 530 px.
- Map: Leaflet with OpenStreetMap-based tiles; pick a provider whose terms allow this use. I draft coordinates, each marked exact or approximate; Chris/client checks them.
- Accessibility WCAG 2.2 AA; per-language titles, `hreflang`, sitemap.

### Choices to confirm when approving
- Public GitHub repo (your default): photos and texts become downloadable there too.
- Rate limit held in memory (no Redis). Accepted risk: limits are per instance.
- CSRF stays enabled per your security rules although there are no forms; if it conflicts with page caching I will raise it.

## Phases (each needs your approval of its file and command list)
1. **Design:** `ui-ux-pro-max`, then static HTML + Tailwind mockups in `web/design/` for home, map, category, monument, credits. Screenshots. **Stop for approval.**
2. **Data:** converter, change report, coordinate draft. **Stop for review.**
3. **App:** git setup (`project-git-setup`), detailed implementation plan (`superpowers:writing-plans`, `vue-development`), build with tests.
4. **Verify:** subagent for type check, lint, tests, build; then `security-reviewer` and `qa-agent`.
5. **Deploy:** `vercel-deploy` notes adapted to Nuxt; branch push for preview, PR to `main` for production. You create the Vercel databases, set variables and run migrate/seed.

After approval, first actions: save this spec to `web/docs/design.md`, and replace the "Open questions" section of `CLAUDE.md` with the decisions above.

## Verification
- Converter tests: 122 monuments, 576 photos all present on disk, every reference resolves, both languages filled.
- Vitest for server routes (valid, unknown slug, bad parameters).
- Playwright: language switch, category filters, monument gallery, map and its list, keyboard use; axe accessibility check.
- Spot-check monument pages in both languages against the CD copy at `C:\Server2Go`.
- Needs a local or disposable PostgreSQL database; confirmed at phase 3.

## Changes after approval
- Node 22 instead of the current LTS (end of life 30 April 2027).
- Send `Referrer-Policy: strict-origin-when-cross-origin`, or OpenStreetMap blocks the map tiles.
