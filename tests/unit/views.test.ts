import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { categoryDetail, categoryList, mapData, monumentDetail } from '../../server/utils/views.ts';
import { contentSchema } from '../../shared/content.ts';

const content = contentSchema.parse(JSON.parse(readFileSync(new URL('../../data/content.json', import.meta.url), 'utf8')));

describe('categoryList', () => {
  it('returns 11 categories with unique slugs, not counting introductions', () => {
    const list = categoryList(content, 'el');
    expect(list).toHaveLength(11);
    expect(new Set(list.map((c) => c.slug)).size).toBe(11);
    expect(list.find((c) => c.id === '3')).toMatchObject({ title: 'Εκκλησίες', slug: 'kisha', count: 29 });
  });
});

describe('categoryDetail', () => {
  it('keeps introductions apart from the monuments', () => {
    const churches = categoryDetail(content, 'el', 'kisha');
    expect(churches?.subcategories).toHaveLength(3);
    expect(churches?.subcategories.every((s) => s.intro && s.monuments.length)).toBe(true);
    expect(churches?.districts).toContain('Μπεράτ');
  });

  it('returns undefined for an unknown slug', () => {
    expect(categoryDetail(content, 'el', 'nope')).toBeUndefined();
  });
});

describe('mapData', () => {
  it('has a pin for each placed monument, in both languages', () => {
    expect(mapData(content, 'el').pins).toHaveLength(112);
    expect(mapData(content, 'sq').pins).toHaveLength(112);
  });
});

describe('monumentDetail', () => {
  it('returns the photos in order with captions', () => {
    const apollonia = monumentDetail(content, 'el', 'apollonia');
    expect(apollonia?.photos).toHaveLength(8);
    expect(apollonia?.photos[0]).toEqual({ file: '1A.jpg', caption: 'Είσοδος της πόλης' });
    expect(apollonia?.position?.approximate).toBe(false);
  });

  it('gives no position and the title as caption when there is nothing else', () => {
    const music = monumentDetail(content, 'sq', 'traditat-muzikore-popullore');
    expect(music?.position).toBeNull();
    expect(music?.photos.every((p) => p.caption)).toBe(true);
  });

  it('returns undefined for an unknown slug', () => {
    expect(monumentDetail(content, 'el', 'nope')).toBeUndefined();
  });
});
