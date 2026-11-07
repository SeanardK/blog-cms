import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { PostEditor } from '@/features/editorial';

export const Route = createFileRoute('/studio/posts/$id')({ component: Page });

function Page() {
  const navigate = useNavigate();
  return (
    <PostEditor
      id={Number(Route.useParams().id) || 0}
      onDeleted={() => void navigate({ to: '/studio', ignoreBlocker: true })}
    />
  );
}
