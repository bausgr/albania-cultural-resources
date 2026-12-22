export default defineEventHandler(async (event) => {
  const lang = readLang(event);
  const slug = readSlug(event);
  return orNotFound(categoryDetail(await getContent(), lang, slug));
});
