import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/studio/')({
  validateSearch: (search): { status?: 'in_review' } => (search.status === 'in_review' ? { status: 'in_review' } : {}),
  component: () => <h1 className="p-8 text-3xl">Posts</h1>,
});
