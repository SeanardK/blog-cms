import { createFileRoute, notFound } from '@tanstack/react-router';
import { FiledList, listArticles, pageFrom } from '@/features/posts';
import { listTerms } from '@/features/taxonomy';
import { pageUrl, shareHead } from '@/lib/seo';

export const Route = createFileRoute('/_site/tags/$slug')({
  validateSearch: (search): { page?: number } => ({ page: pageFrom(search.page) }),
  loaderDeps: ({ search }) => search,
  loader: async ({ params, deps }) => {
    const terms = await listTerms();
    const term = terms.tags.find((item) => item.slug === params.slug);
    if (!term) throw notFound();
    const result = await listArticles({ data: { page: deps.page, tag: term.slug } });
    return { name: term.name, path: `/tags/${term.slug}`, result };
  },
  head: ({ loaderData }) =>
    loaderData
      ? shareHead({
          title: `${loaderData.name} - Margin`,
          description: `Articles filed under ${loaderData.name}.`,
          url: pageUrl(loaderData.result.site!, loaderData.path, loaderData.result.page),
        })
      : { meta: [{ title: 'Not found - Margin' }] },
  component: Page,
});

function Page() {
  const { name, result } = Route.useLoaderData();
  return <FiledList kind="Tag" name={name} result={result} />;
}
