import { createFileRoute } from '@tanstack/react-router';
import { siteUrl } from '@/lib/site';
import { robotsTxt } from '@/lib/sitemap';

export const Route = createFileRoute('/robots.txt')({
  server: {
    handlers: {
      GET: () => new Response(robotsTxt(siteUrl()), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }),
    },
  },
});
