import { createFileRoute, notFound } from '@tanstack/react-router';
import { FiledList, listArticles, pageFrom } from '@/features/posts';
import { listTerms } from '@/features/taxonomy';

export const Route = createFileRoute('/_site/sections/$slug')({
  validateSearch: (search): { page?: number } => ({ page: pageFrom(search.page) }),
  loaderDeps: ({ search }) => search,
  loader: async ({ params, deps }) => {
    const terms = await listTerms();
    const term = terms.sections.find((item) => item.slug === params.slug);
    if (!term) throw notFound();
    const result = await listArticles({ data: { page: deps.page, category: term.slug } });
    return { name: term.name, result };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.name} - Margin` },
          { name: 'description', content: `Articles filed under ${loaderData.name}.` },
        ]
      : [{ title: 'Not found - Margin' }],
  }),
  component: Page,
});

function Page() {
  const { name, result } = Route.useLoaderData();
  return <FiledList kind="Section" name={name} result={result} />;
}
