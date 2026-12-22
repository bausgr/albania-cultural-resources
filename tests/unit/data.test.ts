// Checks what is actually deployed: the committed content and the photo folder.
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contentSchema, isLocalDatabase } from '../../shared/content.ts';

const content = contentSchema.parse(JSON.parse(readFileSync(new URL('../../data/content.json', import.meta.url), 'utf8')));
const ids = (rows: { id: string }[]) => new Set(rows.map((r) => r.id));

describe('committed content', () => {
  it('has a file with the exact same name for every photo', () => {
    const files = new Set(readdirSync(new URL('../../public/photos', import.meta.url)));
    expect(content.photos.filter((p) => !files.has(p.file))).toEqual([]);
  });

  it('resolves every reference', () => {
    const [categories, subcategories, periods, locations, metropolises, monuments] = [
      content.categories, content.subcategories, content.periods, content.locations, content.metropolises, content.monuments,
    ].map(ids);
    const known = (set: Set<string> | undefined, id: string | null) => id === null || set!.has(id);
    expect(content.subcategories.filter((s) => !known(categories, s.categoryId))).toEqual([]);
    expect(content.photos.filter((p) => !known(monuments, p.monumentId))).toEqual([]);
    expect(
      content.monuments
        .filter((m) => !(known(subcategories, m.subcategoryId) && known(periods, m.periodId) && known(locations, m.locationId) && known(metropolises, m.metropolisId)))
        .map((m) => m.id),
    ).toEqual([]);
  });

  it('has unique slugs, a photo for every monument and no two pins on the same spot', () => {
    expect(new Set(content.monuments.map((m) => m.slug)).size).toBe(content.monuments.length);
    const pictured = new Set(content.photos.map((p) => p.monumentId));
    expect(content.monuments.filter((m) => !pictured.has(m.id))).toEqual([]);
    const spots = content.monuments.filter((m) => m.lat !== null && !m.isIntro).map((m) => `${m.lat},${m.lng}`);
    expect(spots.filter((s, i) => spots.indexOf(s) !== i)).toEqual([]);
  });
});

describe('isLocalDatabase', () => {
  it('accepts only this machine', () => {
    expect(isLocalDatabase('postgresql://u@127.0.0.1:5433/a')).toBe(true);
    expect(isLocalDatabase('postgres://u@localhost/a')).toBe(true);
    expect(isLocalDatabase('postgres://u@db.prisma.io:5432/a')).toBe(false);
  });
});
