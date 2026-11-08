import { Link } from '@tanstack/react-router';
import { longDate } from '@/utils/date';
import type { FullArticle } from '../../types';

export function ArticleView({ article }: { article: FullArticle }) {
  return (
    <div className="mx-auto grid max-w-[920px] md:grid-cols-[200px_minmax(0,1fr)]">
      <dl className="flex flex-wrap gap-x-6 gap-y-3 border-b border-line pt-5 pb-4 text-[13px] text-muted md:block md:border-r md:border-b-0 md:pt-14 md:pr-6 md:text-right">
        <div className="md:mb-5">
          <dt className="sr-only">Written by</dt>
          <dd className="text-sm font-semibold text-fg">{article.author.name}</dd>
        </div>
        <div className="md:mb-5">
          <dt className="sr-only">Published</dt>
          <dd className="text-sm font-semibold text-fg">
            <time dateTime={article.publishedAt}>{longDate(article.publishedAt)}</time>
          </dd>
          <dd>{article.readMinutes} min read</dd>
        </div>
        <div>
          <dt className="sr-only">Filed under</dt>
          {article.category && (
            <dd>
              <Link
                to="/sections/$slug"
                params={{ slug: article.category.slug }}
                className="text-sm font-semibold text-fg underline decoration-line underline-offset-4"
              >
                {article.category.name}
              </Link>
            </dd>
          )}
          {article.tags.map((tag) => (
            <dd key={tag.slug}>
              <Link to="/tags/$slug" params={{ slug: tag.slug }} className="underline underline-offset-4">
                {tag.name}
              </Link>
            </dd>
          ))}
        </div>
      </dl>
      <article className="min-w-0 pt-6 pb-14 md:pt-13 md:pl-10">
        <h1 className="mb-4 text-[34px] leading-[1.08] text-balance break-words md:text-5xl">{article.title}</h1>
        {article.summary && <p className="mb-8 font-serif text-[21px] text-muted italic">{article.summary}</p>}
        {article.coverUrl && (
          <img
            src={article.coverUrl}
            alt=""
            width={1360}
            height={765}
            className="mb-8 aspect-video w-full rounded-control border border-line object-cover"
          />
        )}
        <div className="prose" dangerouslySetInnerHTML={{ __html: article.html }} />
      </article>
    </div>
  );
}
