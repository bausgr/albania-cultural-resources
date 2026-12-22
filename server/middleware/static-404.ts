// Existing files are served before this runs. A missing one gets a short answer instead of a
// rendered error page, because these paths are not rate limited.
export default defineEventHandler((event) => {
  if (!/^\/(photos|partners|_nuxt)(\/|\?|$)/.test(event.path)) return;
  setResponseStatus(event, 404);
  setHeader(event, 'Content-Type', 'text/plain; charset=utf-8');
  return 'Not found';
});
