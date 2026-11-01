import type { ReactNode } from 'react';
import { Pager } from '@/components/Pager';
import { StatusMessage } from '@/components/StatusMessage';
import { ArticleRow } from '../../Components/ArticleRow';
import { LeadArticle } from '../../Components/LeadArticle';
import type { ArticlePage } from '../../types';

export function ArticleList({ result, aside }: { result: ArticlePage; aside?: ReactNode }) {
  const [first, ...rest] = result.articles;
  if (!first) return <StatusMessage title="No articles yet" text="Published articles appear here." />;
  const leads = result.page === 1;
  return (
    <>
      {leads && <LeadArticle article={first} aside={aside} />}
      {(leads ? rest : result.articles).map((article) => (
        <ArticleRow key={article.slug} article={article} />
      ))}
      <Pager page={result.page} pages={result.pages} />
    </>
  );
}
