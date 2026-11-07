import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { BaseButton } from '@/components/BaseButton';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Field } from '@/components/Field';
import { useAccount } from '@/features/auth';
import { ApiError, messageOf, request } from '@/lib/api';
import { allowedActions } from '../../actions';
import { StatusTrack } from '../../Components/StatusTrack';
import { mayDelete } from '../../policy';
import type { Post } from '../../types';

type Action = 'submit' | 'publish' | 'return' | 'unpublish';

export function WorkflowPanel({ post, dirty, onDeleted }: { post: Post; dirty: boolean; onDeleted: () => void }) {
  const account = useAccount();
  const queries = useQueryClient();
  const allowed = allowedActions(account, post);
  const [note, setNote] = useState('');
  const [asking, setAsking] = useState<'delete' | 'unpublish' | null>(null);

  const move = useMutation({
    mutationFn: async (action: Action) =>
      (
        await request<Post>(`/posts/${post.id}/${action}`, {
          method: 'POST',
          body: action === 'return' ? { note } : undefined,
        })
      ).data,
    onSuccess: async (result) => {
      setNote('');
      queries.setQueryData(['posts', 'one', post.id], result);
      await queries.invalidateQueries({ queryKey: ['posts', 'list'] });
    },
    onSettled: () => setAsking(null),
  });

  const remove = useMutation({
    mutationFn: () => request(`/posts/${post.id}`, { method: 'DELETE' }),
    onSuccess: async () => {
      onDeleted();
      await queries.invalidateQueries({ queryKey: ['posts', 'list'] });
      queries.removeQueries({ queryKey: ['posts', 'one', post.id] });
    },
    onSettled: () => setAsking(null),
  });

  const failure = move.error ?? remove.error;
  const detail = failure instanceof ApiError ? Object.values(failure.fields).join(' ') : '';
  const busy = move.isPending || dirty;

  return (
    <div className="grid gap-3">
      <StatusTrack status={post.status} />
      {dirty && <p className="text-[13px] text-muted">Save your changes before moving the post on.</p>}
      {allowed.publish && (
        <BaseButton variant="primary" disabled={busy} onClick={() => move.mutate('publish')}>
          Publish
        </BaseButton>
      )}
      {allowed.submit && (
        <BaseButton variant={allowed.publish ? 'default' : 'primary'} disabled={busy} onClick={() => move.mutate('submit')}>
          Send for review
        </BaseButton>
      )}
      {allowed.unpublish && (
        <BaseButton disabled={busy} onClick={() => setAsking('unpublish')}>
          Unpublish
        </BaseButton>
      )}
      {allowed.sendBack && (
        <>
          <Field
            multiline
            label="Note to the writer"
            rows={3}
            maxLength={1000}
            placeholder="What should change?"
            value={note}
            onValue={setNote}
          />
          <BaseButton disabled={busy || !note.trim()} onClick={() => move.mutate('return')}>
            Return to draft
          </BaseButton>
        </>
      )}
      {mayDelete(account, post) && (
        <BaseButton variant="danger" onClick={() => setAsking('delete')}>
          Delete post
        </BaseButton>
      )}
      {failure && (
        <p role="alert" className="text-[13px] text-off">
          {detail || messageOf(failure)}
        </p>
      )}
      {asking === 'delete' && (
        <ConfirmDialog
          title="Delete this post?"
          message="This cannot be undone."
          action="Delete"
          pending={remove.isPending}
          onClose={() => setAsking(null)}
          onConfirm={() => remove.mutate()}
        />
      )}
      {asking === 'unpublish' && (
        <ConfirmDialog
          title="Take this article off the site?"
          message="Readers can no longer open it. You can publish it again later."
          action="Unpublish"
          pending={move.isPending}
          onClose={() => setAsking(null)}
          onConfirm={() => move.mutate('unpublish')}
        />
      )}
    </div>
  );
}
