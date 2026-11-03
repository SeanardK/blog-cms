import { describe, expect, it } from 'vitest';
import { jsonLd, pageUrl, shareHead } from './seo';
import { robotsTxt, sitemapXml } from './sitemap';

describe('search metadata', () => {
  it('gives an absolute canonical address and a fallback share image', () => {
    const head = shareHead({ title: 'T', description: 'D', url: pageUrl('https://blog.test', '/', 2) });

    expect(head.links).toEqual([{ rel: 'canonical', href: 'https://blog.test/?page=2' }]);
    expect(head.meta).toContainEqual({ property: 'og:image', content: 'https://blog.test/share.png' });
  });

  it('cannot be broken out of its script tag by a title', () => {
    const script = jsonLd({ headline: '</script><script>alert(1)' });

    expect(script.children).not.toContain('<');
    expect(JSON.parse(script.children).headline).toBe('</script><script>alert(1)');
  });

  it('lists addresses safely in the sitemap and hides the studio from crawlers', () => {
    const xml = sitemapXml('https://blog.test', [{ path: '/articles/a&b', updatedAt: '2026-11-01T00:00:00Z' }]);

    expect(xml).toContain('<loc>https://blog.test/articles/a&#38;b</loc>');
    expect(xml).toContain('<lastmod>2026-11-01T00:00:00Z</lastmod>');
    expect(robotsTxt('https://blog.test')).toContain('Disallow: /studio');
    expect(robotsTxt('https://blog.test')).toContain('Sitemap: https://blog.test/sitemap.xml');
  });
});
