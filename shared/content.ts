import { z } from 'zod';

const id = z.string().regex(/^\d+$/);
const text = z.string().min(1);
const named = z.object({ id, titleEl: text, titleSq: text });

export const contentSchema = z.object({
  categories: z.array(named),
  subcategories: z.array(named.extend({ categoryId: id })),
  periods: z.array(named),
  locations: z.array(named),
  metropolises: z.array(named),
  monuments: z.array(
    named.extend({
      slug: z.string().regex(/^[a-z0-9-]+$/),
      subcategoryId: id,
      metropolisId: id.nullable(),
      periodId: id.nullable(),
      locationId: id.nullable(),
      textEl: text,
      textSq: text,
      isIntro: z.boolean(),
      lat: z.number().min(39).max(43).nullable(),
      lng: z.number().min(19).max(21.5).nullable(),
      coordPrecision: z.enum(['exact', 'approximate']).nullable(),
    }),
  ),
  photos: z.array(z.object({ id, monumentId: id, file: z.string().regex(/^[A-Za-z0-9_-]+\.(jpg|jpeg|png|gif)$/i), rank: z.number().int(), captionEl: z.string(), captionSq: z.string() })),
});
export type Content = z.infer<typeof contentSchema>;

export function slugify(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function isLocalDatabase(connectionString: string): boolean {
  return ['localhost', '127.0.0.1', '[::1]'].includes(new URL(connectionString).hostname);
}
