export default defineEventHandler(async (event) => {
  const lang = readLang(event);
  const slug = readSlug(event);
  return orNotFound(monumentDetail(await getContent(), lang, slug));
});
