import { createFileRoute, notFound } from '@tanstack/react-router';

export const Route = createFileRoute('/_site/sections/$slug')({
  loader: () => {
    throw notFound();
  },
});
