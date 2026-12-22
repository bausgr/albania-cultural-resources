# Cultural Resources of Albania: build plan

**Spec:** `design.md`. **Mockups:** `../design/*.html`. **Executed:** in one session, task by task.

**Goal:** a public, read-only, two-language (`/el`, `/sq`) site over PostgreSQL.

## Constraints
- Node `22.x`, Nuxt 4, TypeScript strict, Prisma 7, Zod, Tailwind 4, WCAG 2.2 AA.
- No auth, no forms, no state-changing routes. In-memory rate limit. CSRF on.
- `Referrer-Policy: strict-origin-when-cross-origin` (map tiles).
- Never read or write `.env`. Local database: the installed PostgreSQL on port 5432.

## One deviation from the spec
Data is cached, not HTML. Cached HTML would reuse the CSP nonce and CSRF token. The server loads the content from the database once, keeps it for 10 minutes, and renders each page from it.

## Units
| File | Responsibility |
|---|---|
| `shared/content.ts` | Zod schema and types of the whole content; `slugify`. Used by seed and server |
| `shared/api.ts` | Types returned by the API |
| `server/utils/views.ts` | Pure functions: `categoryList`, `categoryDetail`, `mapData`, `monumentDetail` `(content, lang, slug?)`; `undefined` for an unknown slug |
| `server/utils/content.ts` | Database to `Content`, cached |
| `server/api/**` | Validate `lang` and slug with Zod (400), call a view, 404 if unknown |
| `app/pages` | `index` (language choice), `home`, `map`, `categories/[categorySlug]`, `monuments/[monumentSlug]`, `credits` |

## Tasks
1. Scaffold: package.json, Nuxt config, lint, TypeScript. Check: `nuxt typecheck` passes.
2. Data: schema, migration, seed (replaces the content in one transaction, safe to run again). Check: counts 11/16/122/576 after two runs.
3. Server: views (tests first, against `data/content.json`), routes, sitemap, security. Check: unit tests.
4. Interface: layout, components, pages, map, both locale files. Check: browser.
5. Browser tests: language switch, filters, gallery, map list, keyboard, 404, security headers, axe.
6. Verify and review by helper agents; then show changes before any commit.

## Failure cases with tests
- Unknown slug or language: 404 or 400, never 500.
- Monument without pin, period or district: page renders without that row or map.
- Filters that match nothing: a message, not an empty page.
- Database unreachable: error page without internal details.
- JavaScript off: category lists and monument text still readable.
