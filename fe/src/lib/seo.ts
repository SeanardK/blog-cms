interface Share {
  title: string;
  description: string;
  url: string;
  image?: string;
  type?: 'website' | 'article';
}

export function shareHead({ title, description, url, image, type = 'website' }: Share) {
  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: url },
      { property: 'og:type', content: type },
      { property: 'og:site_name', content: 'Margin' },
      { property: 'og:image', content: image || new URL('/share.png', url).href },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: [{ rel: 'canonical', href: url }],
  };
}

export const jsonLd = (data: object) => ({
  type: 'application/ld+json',
  children: JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c'),
});

export function pageUrl(site: string, path: string, page = 1) {
  const url = new URL(path, site);
  if (page > 1) url.searchParams.set('page', String(page));
  return url.href;
}
