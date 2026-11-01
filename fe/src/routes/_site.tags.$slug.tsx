import { createFileRoute, notFound } from '@tanstack/react-router';

export const Route = createFileRoute('/_site/tags/$slug')({
  loader: () => {
    throw notFound();
  },
});
