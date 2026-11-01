import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { dayOf, monthYearOf } from '@/utils/date';
import type { Article } from '../../types';

export function LeadArticle({ article, aside }: { article: Article; aside?: ReactNode }) {
  return (
    <div className="grid border-b border-line md:grid-cols-[150px_minmax(0,1fr)] lg:grid-cols-[150px_minmax(0,1fr)_300px]">
      <p className="pt-6 text-[13px] text-muted md:border-r md:border-line md:py-11 md:pr-5">
        <time dateTime={article.publishedAt}>
          <span className="mr-1.5 md:mr-0 md:mb-1.5 md:block md:font-serif md:text-[44px] md:leading-none md:text-fg">
            {dayOf(article.publishedAt)}
          </span>
          {monthYearOf(article.publishedAt)}
        </time>
      </p>
      <article className="pt-2 pb-8 md:px-8 md:py-11">
        {article.category && <p className="text-[13px] font-semibold text-accent">{article.category.name}</p>}
        <h2 className="mt-2.5 mb-4 text-[32px] leading-[1.08] text-balance md:text-[46px]">
          <Link to="/articles/$slug" params={{ slug: article.slug }} className="hover:text-accent">
            {article.title}
          </Link>
        </h2>
        <p className="max-w-[56ch] font-serif text-[19px] text-muted">{article.excerpt}</p>
        <p className="mt-5 text-[13px] text-muted">
          {article.author.name}, {article.readMinutes} min read
        </p>
      </article>
      {aside && (
        <div className="border-t border-line py-6 md:col-span-2 lg:col-span-1 lg:border-t-0 lg:border-l lg:py-11 lg:pl-7">
          {aside}
        </div>
      )}
    </div>
  );
}
