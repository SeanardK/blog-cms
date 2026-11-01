import type { Article } from '@/features/posts';

export const demoArticle = (over: Partial<Article> = {}): Article => ({
  title: 'Demo: a story',
  slug: 'demo-a-story',
  excerpt: 'Demo summary.',
  coverUrl: '',
  author: { name: 'Demo Ana' },
  category: { name: 'Guides', slug: 'guides' },
  tags: [{ name: 'Writing', slug: 'writing' }],
  publishedAt: '2026-11-12T09:00:00Z',
  updatedAt: '2026-11-12T09:00:00Z',
  readMinutes: 4,
  ...over,
});
