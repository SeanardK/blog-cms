import { Link } from '@tanstack/react-router';
import { shortDate } from '@/utils/date';
import type { Article } from '../../types';

export function ArticleRow({ article }: { article: Article }) {
  return (
    <article className="grid border-b border-line md:grid-cols-[150px_minmax(0,1fr)] lg:grid-cols-[150px_minmax(0,1fr)_300px]">
      <p className="pt-5 text-[13px] text-muted md:border-r md:border-line md:py-7 md:pr-5">
        <time dateTime={article.publishedAt}>{shortDate(article.publishedAt)}</time>
      </p>
      <div className="pt-1.5 pb-6 md:px-8 md:py-7">
        {article.category && <p className="text-[13px] font-semibold text-accent">{article.category.name}</p>}
        <h2 className="mt-1 mb-2 text-[23px] leading-tight md:text-[28px]">
          <Link to="/articles/$slug" params={{ slug: article.slug }} className="hover:text-accent">
            {article.title}
          </Link>
        </h2>
        <p className="max-w-[62ch] text-muted">{article.excerpt}</p>
        <p className="mt-4 text-[13px] text-muted">
          {article.author.name}, {article.readMinutes} min read
        </p>
      </div>
    </article>
  );
}
