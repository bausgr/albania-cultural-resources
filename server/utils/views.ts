// Pure functions that turn the whole content into what one page needs.
import type { CategoryDetail, CategorySummary, Lang, MapData, MonumentCard, MonumentDetail } from '../../shared/api.ts';
import { slugify, type Content } from '../../shared/content.ts';

type Monument = Content['monuments'][number];
type Named = { id: string; titleEl: string; titleSq: string };

const title = (row: Named, lang: Lang) => (lang === 'el' ? row.titleEl : row.titleSq);
const lookup = (rows: Named[], id: string | null, lang: Lang) => {
  const row = rows.find((r) => r.id === id);
  return row ? title(row, lang) : null;
};
const byId = (a: { id: string }, b: { id: string }) => Number(a.id) - Number(b.id);

function photosOf(content: Content, monumentId: string) {
  return content.photos.filter((p) => p.monumentId === monumentId).sort((a, b) => a.rank - b.rank || byId(a, b));
}

function card(content: Content, lang: Lang, m: Monument): MonumentCard {
  return {
    id: m.id,
    slug: m.slug,
    title: title(m, lang),
    district: lookup(content.locations, m.locationId, lang),
    cover: photosOf(content, m.id)[0]?.file ?? null,
  };
}

function monumentsOfCategory(content: Content, categoryId: string) {
  const subs = new Set(content.subcategories.filter((s) => s.categoryId === categoryId).map((s) => s.id));
  return content.monuments.filter((m) => subs.has(m.subcategoryId));
}

export function categoryList(content: Content, lang: Lang): CategorySummary[] {
  return [...content.categories].sort(byId).map((category) => {
    const items = monumentsOfCategory(content, category.id).filter((m) => !m.isIntro).sort(byId);
    const first = items[0];
    return {
      id: category.id,
      slug: slugify(category.titleSq),
      title: title(category, lang),
      count: items.length,
      cover: first ? card(content, lang, first).cover : null,
    };
  });
}

export function categoryDetail(content: Content, lang: Lang, slug: string): CategoryDetail | undefined {
  const category = content.categories.find((c) => slugify(c.titleSq) === slug);
  if (!category) return undefined;
  const subcategories = content.subcategories
    .filter((s) => s.categoryId === category.id)
    .sort(byId)
    .map((sub) => {
      const all = content.monuments.filter((m) => m.subcategoryId === sub.id);
      const intro = all.find((m) => m.isIntro);
      const text = intro ? (lang === 'el' ? intro.textEl : intro.textSq).replace(/\s+/g, ' ') : '';
      return {
        id: sub.id,
        title: title(sub, lang),
        intro: intro
          ? { slug: intro.slug, title: title(intro, lang), excerpt: text.length > 280 ? `${text.slice(0, 280).replace(/\s\S*$/, '')}…` : text }
          : null,
        monuments: all
          .filter((m) => !m.isIntro)
          .map((m) => card(content, lang, m))
          .sort((a, b) => a.title.localeCompare(b.title, lang)),
      };
    })
    .filter((s) => s.intro || s.monuments.length);
  const districts = [...new Set(subcategories.flatMap((s) => s.monuments.flatMap((m) => m.district ?? [])))];
  return { title: title(category, lang), slug, subcategories, districts: districts.sort((a, b) => a.localeCompare(b, lang)) };
}

export function mapData(content: Content, lang: Lang): MapData {
  const categoryOf = new Map(content.subcategories.map((s) => [s.id, s.categoryId]));
  const pins = content.monuments
    .flatMap((m) =>
      m.lat === null || m.lng === null || m.isIntro
        ? []
        : [{ ...card(content, lang, m), categoryId: categoryOf.get(m.subcategoryId) ?? '', lat: m.lat, lng: m.lng }],
    )
    .sort((a, b) => a.title.localeCompare(b.title, lang));
  const used = new Set(pins.map((p) => p.categoryId));
  const categories = [...content.categories].sort(byId).filter((c) => used.has(c.id));
  return { categories: categories.map((c) => ({ id: c.id, title: title(c, lang) })), pins };
}

export function monumentDetail(content: Content, lang: Lang, slug: string): MonumentDetail | undefined {
  const m = content.monuments.find((x) => x.slug === slug);
  const sub = content.subcategories.find((s) => s.id === m?.subcategoryId);
  const category = content.categories.find((c) => c.id === sub?.categoryId);
  if (!m || !sub || !category) return undefined;
  const name = title(m, lang);
  return {
    slug: m.slug,
    title: name,
    category: { slug: slugify(category.titleSq), title: title(category, lang) },
    subcategory: title(sub, lang),
    period: lookup(content.periods, m.periodId, lang),
    district: lookup(content.locations, m.locationId, lang),
    metropolis: lookup(content.metropolises, m.metropolisId, lang),
    text: lang === 'el' ? m.textEl : m.textSq,
    position: m.lat === null || m.lng === null ? null : { lat: m.lat, lng: m.lng, approximate: m.coordPrecision !== 'exact' },
    photos: photosOf(content, m.id).map((p) => ({ file: p.file, caption: (lang === 'el' ? p.captionEl : p.captionSq) || name })),
  };
}
