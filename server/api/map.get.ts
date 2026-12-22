export default defineEventHandler(async (event) => {
  const lang = readLang(event);
  return mapData(await getContent(), lang);
});
