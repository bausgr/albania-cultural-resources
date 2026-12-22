export default defineEventHandler(async (event) => {
  const lang = readLang(event);
  return categoryList(await getContent(), lang);
});
