import type { H3Event } from 'h3';
import { z } from 'zod';

const langSchema = z.enum(['el', 'sq']);
const slugSchema = z.string().max(200).regex(/^[a-z0-9-]+$/);

export function readLang(event: H3Event) {
  const parsed = langSchema.safeParse(getQuery(event).lang);
  if (!parsed.success) throw createError({ statusCode: 400, statusMessage: 'Invalid language' });
  return parsed.data;
}

export function readSlug(event: H3Event) {
  const parsed = slugSchema.safeParse(getRouterParam(event, 'slug'));
  if (!parsed.success) throw createError({ statusCode: 400, statusMessage: 'Invalid address' });
  return parsed.data;
}

export function orNotFound<T>(value: T | undefined): T {
  if (value === undefined) throw createError({ statusCode: 404, statusMessage: 'Not found' });
  return value;
}
