import { describe, expect, it, vi } from 'vitest';
import { keepFresh } from '../../server/utils/keep-fresh.ts';
import { sitemapXml } from '../../server/utils/sitemap.ts';

describe('keepFresh', () => {
  it('reloads only after the time is up, and keeps the last good value when that fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    let time = 0;
    const load = vi.fn<() => Promise<string>>().mockResolvedValueOnce('first').mockRejectedValueOnce(new Error('down')).mockResolvedValueOnce('third');
    const get = keepFresh(load, 100, () => time);
    await expect(get()).resolves.toBe('first');
    time = 50;
    await expect(get()).resolves.toBe('first');
    expect(load).toHaveBeenCalledTimes(1);
    time = 200;
    await expect(get()).resolves.toBe('first');
    time = 400;
    await expect(get()).resolves.toBe('third');
  });

  it('passes the error on when there is nothing to serve, and tries again next time', async () => {
    const load = vi.fn<() => Promise<string>>().mockRejectedValueOnce(new Error('down')).mockResolvedValueOnce('ok');
    const get = keepFresh(load, 100);
    await expect(get()).rejects.toThrow('down');
    await expect(get()).resolves.toBe('ok');
  });
});

describe('sitemapXml', () => {
  it('lists each path in both languages, without a double slash, and escapes the address', () => {
    const xml = sitemapXml('https://a.example/?x=1&y=2/', ['', '/map']);
    expect(xml.match(/<loc>/g)).toHaveLength(4);
    expect(sitemapXml('https://a.example/', ['/map'])).toContain('<loc>https://a.example/sq/map</loc>');
    expect(xml).toContain('&#38;');
  });
});
