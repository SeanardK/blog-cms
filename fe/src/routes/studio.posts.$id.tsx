import { createFileRoute } from '@tanstack/react-router';
import { PostEditor } from '@/features/editorial';

export const Route = createFileRoute('/studio/posts/$id')({ component: Page });

function Page() {
  return <PostEditor id={Number(Route.useParams().id) || 0} />;
}
