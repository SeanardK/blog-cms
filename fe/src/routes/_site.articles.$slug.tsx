import { createFileRoute } from '@tanstack/react-router';
import { ArticleView, getArticle } from '@/features/posts';

export const Route = createFileRoute('/_site/articles/$slug')({
  loader: ({ params }) => getArticle({ data: params.slug }),
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [{ title: `${loaderData.title} - Margin` }, { name: 'description', content: loaderData.excerpt }]
      : [{ title: 'Not found - Margin' }],
  }),
  component: ArticlePage,
});

function ArticlePage() {
  return <ArticleView article={Route.useLoaderData()} />;
}
