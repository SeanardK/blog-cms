import { useQuery } from '@tanstack/react-query';
import { BaseButton } from '@/components/BaseButton';
import { StatusMessage } from '@/components/StatusMessage';
import { useAccount } from '@/features/auth';
import { messageOf, request } from '@/lib/api';
import { mayEdit } from '../../policy';
import type { Post, Term } from '../../types';
import { PostForm } from '../PostForm';
import { WorkflowPanel } from '../WorkflowPanel';

interface Props {
  id: number | null;
  onCreated?: (post: Post) => void;
  onDeleted?: () => void;
}

export function PostEditor({ id, onCreated, onDeleted = () => undefined }: Props) {
  const account = useAccount();
  const post = useQuery({
    queryKey: ['posts', 'one', id],
    queryFn: async () => (await request<Post>(`/posts/${id}`)).data,
    enabled: id !== null,
  });
  const terms = useQuery({
    queryKey: ['terms'],
    queryFn: async () => {
      const [sections, tags] = await Promise.all([request<Term[]>('/categories'), request<Term[]>('/tags')]);
      return { sections: sections.data, tags: tags.data };
    },
  });
  const failure = post.error ?? terms.error;

  if (failure) {
    return (
      <StatusMessage alert title="Could not open this post" text={messageOf(failure)}>
        <BaseButton onClick={() => void Promise.all([post.refetch(), terms.refetch()])}>Try again</BaseButton>
      </StatusMessage>
    );
  }
  if (!terms.data || (id !== null && !post.data)) {
    return (
      <p role="status" className="py-10 text-center text-muted">
        Opening
      </p>
    );
  }
  const current = id === null ? null : post.data!;
  return (
    <PostForm
      key={id ?? 'new'}
      post={current}
      sections={terms.data.sections}
      tags={terms.data.tags}
      editable={!current || mayEdit(account, current)}
      onCreated={onCreated}
      controls={current ? (dirty) => <WorkflowPanel post={current} dirty={dirty} onDeleted={onDeleted} /> : undefined}
    />
  );
}
