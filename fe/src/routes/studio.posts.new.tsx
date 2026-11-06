import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { PostEditor } from '@/features/editorial';

export const Route = createFileRoute('/studio/posts/new')({ component: Page });

function Page() {
  const navigate = useNavigate();
  return (
    <PostEditor
      id={null}
      onCreated={(post) =>
        void navigate({ to: '/studio/posts/$id', params: { id: String(post.id) }, ignoreBlocker: true })
      }
    />
  );
}
