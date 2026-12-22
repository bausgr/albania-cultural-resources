// Loads data/content.json into the database. Replaces the content in one transaction, so it can be run again.
import { readFileSync } from 'node:fs';
import { PrismaPg } from '@prisma/adapter-pg';
import { contentSchema, isLocalDatabase, slugify } from '../shared/content.ts';
import { PrismaClient } from '../server/generated/prisma/client.ts';

try {
  process.loadEnvFile();
} catch {
  // No .env file: the variables come from the environment.
}
const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
if (!connectionString) throw new Error('Set DATABASE_URL');
// The seed deletes all content first, so a remote database must be named on purpose.
const { hostname } = new URL(connectionString);
if (!isLocalDatabase(connectionString) && process.env.SEED_CONFIRM !== hostname) {
  throw new Error(`This replaces all content on ${hostname}. To go ahead, set SEED_CONFIRM=${hostname}`);
}

const content = contentSchema.parse(JSON.parse(readFileSync(new URL('../data/content.json', import.meta.url), 'utf8')));
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
const num = (value: string | null) => (value === null ? null : Number(value));
const named = (row: { id: string; titleEl: string; titleSq: string }) => ({ id: Number(row.id), titleEl: row.titleEl, titleSq: row.titleSq });

await prisma.$transaction(
  async (db) => {
    await db.photo.deleteMany();
    await db.monument.deleteMany();
    await db.subcategory.deleteMany();
    await db.category.deleteMany();
    await db.period.deleteMany();
    await db.location.deleteMany();
    await db.metropolis.deleteMany();

    await db.category.createMany({ data: content.categories.map((c) => ({ ...named(c), slug: slugify(c.titleSq) })) });
    await db.subcategory.createMany({ data: content.subcategories.map((s) => ({ ...named(s), categoryId: Number(s.categoryId) })) });
    await db.period.createMany({ data: content.periods.map(named) });
    await db.location.createMany({ data: content.locations.map(named) });
    await db.metropolis.createMany({ data: content.metropolises.map(named) });
    await db.monument.createMany({
      data: content.monuments.map((m) => ({
        ...m,
        id: Number(m.id),
        subcategoryId: Number(m.subcategoryId),
        periodId: num(m.periodId),
        locationId: num(m.locationId),
        metropolisId: num(m.metropolisId),
      })),
    });
    await db.photo.createMany({ data: content.photos.map((p) => ({ ...p, id: Number(p.id), monumentId: Number(p.monumentId) })) });
  },
  { timeout: 60_000 },
);

const counts = await Promise.all([prisma.category.count(), prisma.subcategory.count(), prisma.monument.count(), prisma.photo.count()]);
console.log('categories %d, subcategories %d, monuments %d, photos %d', ...counts);
await prisma.$disconnect();
