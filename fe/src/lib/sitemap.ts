interface Entry {
  path: string;
  updatedAt?: string;
}

const escape = (value: string) =>
  value.replace(/[<>&'"]/g, (character) => `&#${character.charCodeAt(0)};`);

export function sitemapXml(site: string, entries: Entry[]) {
  const urls = entries.map(({ path, updatedAt }) => {
    const modified = updatedAt ? `<lastmod>${escape(updatedAt)}</lastmod>` : '';
    return `<url><loc>${escape(new URL(path, site).href)}</loc>${modified}</url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`;
}

export const robotsTxt = (site: string) =>
  `User-agent: *\nDisallow: /studio\nDisallow: /api\nSitemap: ${new URL('/sitemap.xml', site).href}\n`;
