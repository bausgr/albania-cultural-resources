export default defineEventHandler(async (event) => {
  // Never built from the request's host name, which the visitor controls.
  const siteUrl = useRuntimeConfig(event).public.siteUrl;
  if (!siteUrl) throw createError({ statusCode: 404, statusMessage: 'Not found' });
  const content = await getContent();
  const paths = [
    '',
    '/map',
    '/credits',
    ...categoryList(content, 'el').map((c) => `/categories/${c.slug}`),
    ...content.monuments.map((m) => `/monuments/${m.slug}`),
  ];
  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8');
  return sitemapXml(siteUrl, paths);
});
