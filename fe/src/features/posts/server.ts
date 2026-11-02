import { notFound } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { BackendError, fromBackend } from '@/lib/backend';
import { pageCount, pageFrom, pageSize } from './page';
import { isSlug } from './slug';
import type { Article, ArticlePage, FullArticle } from './types';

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

export const getArticle = createServerFn({ method: 'GET' })
  .validator((slug: string) => String(slug))
  .handler(async ({ data: slug }): Promise<FullArticle> => {
    if (!isSlug(slug)) throw notFound();
    try {
      return (await fromBackend<FullArticle>(`/public/posts/${slug}`)).data;
    } catch (error) {
      if (error instanceof BackendError && error.status === 404) throw notFound();
      throw error;
    }
  });
