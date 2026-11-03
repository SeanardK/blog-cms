import { createFileRoute } from '@tanstack/react-router';
import { fromBackend } from '@/lib/backend';
import { siteUrl } from '@/lib/site';
import { sitemapXml } from '@/lib/sitemap';

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async () => {
        const [articles, sections, tags] = await Promise.all([
          fromBackend<{ slug: string; updatedAt: string }[]>('/public/slugs'),
          fromBackend<{ slug: string; articles: number }[]>('/categories'),
          fromBackend<{ slug: string }[]>('/tags'),
        ]);
        const entries = [
          { path: '/' },
          ...sections.data.filter((item) => item.articles > 0).map((item) => ({ path: `/sections/${item.slug}` })),
          ...tags.data.map((item) => ({ path: `/tags/${item.slug}` })),
          ...articles.data.map((item) => ({ path: `/articles/${item.slug}`, updatedAt: item.updatedAt })),
        ];
        return new Response(sitemapXml(siteUrl(), entries), {
          headers: { 'Content-Type': 'application/xml; charset=utf-8' },
        });
      },
    },
  },
});
