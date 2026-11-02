import { StatusMessage } from '@/components/StatusMessage';
import type { ArticlePage } from '../../types';
import { ArticleList } from '../ArticleList';

export function FiledList({ kind, name, result }: { kind: 'Section' | 'Tag'; name: string; result: ArticlePage }) {
  return (
    <>
      <header className="border-b border-line py-8">
        <p className="text-[13px] font-semibold text-accent">{kind}</p>
        <h1 className="mt-1 text-4xl break-words">{name}</h1>
      </header>
      {result.articles.length ? (
        <ArticleList result={result} />
      ) : (
        <StatusMessage title="Nothing here yet" text="No published article is filed under this." />
      )}
    </>
  );
}
