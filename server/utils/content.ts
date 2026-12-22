// Loads the whole content from the database and keeps it in memory for ten minutes.
import { PrismaPg } from '@prisma/adapter-pg';
import type { Content } from '../../shared/content';
import { PrismaClient } from '../generated/prisma/client';
import { keepFresh } from './keep-fresh';

let prisma: PrismaClient | undefined;

function client() {
  // Vercel's database integration puts the pooled address in its own variable.
  const connectionString = process.env.DATABASE_URL_POOLED || process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL is not set');
  // Without time limits a hanging database blocks every request, and the cached content is never used.
  prisma ??= new PrismaClient({ adapter: new PrismaPg({ connectionString, connectionTimeoutMillis: 5_000, query_timeout: 10_000 }) });
  return prisma;
}

const str = (value: number | null) => (value === null ? null : String(value));
const withStringId = <T extends { id: number }>(row: T) => ({ ...row, id: String(row.id) });

async function load(): Promise<Content> {
  const db = client();
  // One snapshot, so a refresh during a re-seed cannot mix old and new rows.
  const [categories, subcategories, periods, locations, metropolises, monuments, photos] = await db.$transaction([
    db.category.findMany(),
    db.subcategory.findMany(),
    db.period.findMany(),
    db.location.findMany(),
    db.metropolis.findMany(),
    db.monument.findMany(),
    db.photo.findMany(),
  ], { isolationLevel: 'RepeatableRead' });
  return {
    categories: categories.map(withStringId),
    subcategories: subcategories.map((s) => ({ ...withStringId(s), categoryId: String(s.categoryId) })),
    periods: periods.map(withStringId),
    locations: locations.map(withStringId),
    metropolises: metropolises.map(withStringId),
    monuments: monuments.map((m) => ({
      ...withStringId(m),
      coordPrecision: m.coordPrecision as 'exact' | 'approximate' | null,
      subcategoryId: String(m.subcategoryId),
      periodId: str(m.periodId),
      locationId: str(m.locationId),
      metropolisId: str(m.metropolisId),
    })),
    photos: photos.map((p) => ({ ...withStringId(p), monumentId: String(p.monumentId) })),
  };
}

export const getContent = keepFresh(load, 10 * 60_000);
