import { createServerFn } from '@tanstack/react-start';
import { fromBackend } from '@/lib/backend';
import { pageCount, pageFrom, pageSize } from './page';
import type { Article, ArticlePage } from './types';

export interface ArticleQuery {
  page?: number;
  category?: string;
  tag?: string;
}

const text = (value: unknown) => (typeof value === 'string' ? value.slice(0, 220) : undefined);

export const listArticles = createServerFn({ method: 'GET' })
  .validator((input: ArticleQuery) => ({
    page: pageFrom(input.page) ?? 1,
    category: text(input.category),
    tag: text(input.tag),
  }))
  .handler(async ({ data }): Promise<ArticlePage> => {
    const query = new URLSearchParams({ page: String(data.page), limit: String(pageSize) });
    if (data.category) query.set('category', data.category);
    if (data.tag) query.set('tag', data.tag);
    const { data: articles, meta } = await fromBackend<Article[]>(`/public/posts?${query}`);
    return { articles, page: data.page, pages: pageCount(meta?.total ?? 0) };
  });
