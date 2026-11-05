import { createFileRoute } from '@tanstack/react-router';
import { listSearch, PostList } from '@/features/editorial';

export const Route = createFileRoute('/studio/')({ validateSearch: listSearch, component: Page });

function Page() {
  return <PostList {...Route.useSearch()} />;
}
