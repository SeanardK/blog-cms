import { createFileRoute } from '@tanstack/react-router';
import { ArticleView, getArticle } from '@/features/posts';
import { jsonLd, pageUrl, shareHead } from '@/lib/seo';

export const Route = createFileRoute('/_site/articles/$slug')({
  loader: ({ params }) => getArticle({ data: params.slug }),
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: 'Not found - Margin' }] };
    const url = pageUrl(loaderData.site, `/articles/${loaderData.slug}`);
    return {
      ...shareHead({
        title: `${loaderData.title} - Margin`,
        description: loaderData.excerpt,
        url,
        image: loaderData.coverUrl,
        type: 'article',
      }),
      scripts: [
        jsonLd({
          '@type': 'BlogPosting',
          headline: loaderData.title,
          description: loaderData.excerpt,
          datePublished: loaderData.publishedAt,
          dateModified: loaderData.updatedAt,
          author: { '@type': 'Person', name: loaderData.author.name },
          mainEntityOfPage: url,
          ...(loaderData.coverUrl ? { image: loaderData.coverUrl } : {}),
        }),
      ],
    };
  },
  component: ArticlePage,
});

function ArticlePage() {
  return <ArticleView article={Route.useLoaderData()} />;
}
