import { createFileRoute } from '@tanstack/react-router';
import { ArticleList, listArticles, pageFrom } from '@/features/posts';
import { SectionsPanel } from '@/features/taxonomy';
import { pageUrl, shareHead } from '@/lib/seo';
import { Route as SiteRoute } from './_site';

export const Route = createFileRoute('/_site/')({
  validateSearch: (search): { page?: number } => ({ page: pageFrom(search.page) }),
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => listArticles({ data: deps }),
  head: ({ loaderData }) =>
    loaderData
      ? shareHead({
          title: 'Margin: latest articles',
          description: 'The latest articles from Margin, a demo publication.',
          url: pageUrl(loaderData.site!, '/', loaderData.page),
        })
      : {},
  component: HomePage,
});

function HomePage() {
  const result = Route.useLoaderData();
  const { sections, tags } = SiteRoute.useLoaderData();
  return (
    <>
      <h1 className="sr-only">Latest articles</h1>
      <ArticleList result={result} aside={<SectionsPanel sections={sections} tags={tags} />} />
    </>
  );
}
