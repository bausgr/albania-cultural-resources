const escapeXml = (text: string) => text.replace(/[<>&'"]/g, (c) => `&#${c.charCodeAt(0)};`);

export function sitemapXml(siteUrl: string, paths: string[]): string {
  const base = siteUrl.replace(/\/+$/, '');
  const urls = ['el', 'sq'].flatMap((lang) => paths.map((path) => `<url><loc>${escapeXml(`${base}/${lang}${path}`)}</loc></url>`));
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`;
}
