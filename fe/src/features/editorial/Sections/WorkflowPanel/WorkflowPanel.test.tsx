import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Account } from '@/features/auth';
import { demoPost, mockApi, renderStudio, type Handlers } from '@/test/studio';
import type { Post } from '../../types';
import { WorkflowPanel } from './WorkflowPanel';

const labels = ['Publish', 'Send for review', 'Unpublish', 'Return to draft', 'Delete post'];

function show(status: string, roles: Account['roles'], handlers: Handlers = {}, dirty = false) {
  const calls = mockApi(handlers);
  const onDeleted = vi.fn();
  const view = renderStudio(
    <WorkflowPanel post={demoPost({ status }) as Post} dirty={dirty} onDeleted={onDeleted} />,
    roles,
  );
  return { calls, onDeleted, ...view };
}

const offered = () => labels.filter((name) => screen.queryByRole('button', { name }));

describe('workflow controls', () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    ['draft', ['author'], ['Send for review', 'Delete post']],
    ['in_review', ['author'], []],
    ['published', ['author'], []],
    ['in_review', ['editor'], ['Publish', 'Return to draft', 'Delete post']],
    ['published', ['editor'], ['Unpublish', 'Delete post']],
    ['unpublished', ['editor'], ['Publish', 'Return to draft', 'Delete post']],
  ] as const)('offers the right moves for %s as %s', (status, roles, expected) => {
    show(status, [...roles]);

    expect(offered().sort()).toEqual([...expected].sort());
    expect(screen.getByRole('list', { name: 'Progress' })).toBeInTheDocument();
  });

  it('returns a post with the note the editor wrote', async () => {
    const user = userEvent.setup();
    const { calls } = show('in_review', ['editor'], {
      'POST /posts/7/return': () => ({ data: demoPost() }),
    });
    const send = screen.getByRole('button', { name: 'Return to draft' });
    expect(send).toBeDisabled();
    await user.type(screen.getByLabelText('Note to the writer'), 'Add a source');
    await user.click(send);

    await waitFor(() => expect(calls['POST /posts/7/return']).toEqual([{ note: 'Add a source' }]));
  });

  it('holds every move while changes are unsaved', () => {
    show('draft', ['editor'], {}, true);

    expect(screen.getByRole('button', { name: 'Publish' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Send for review' })).toBeDisabled();
  });

  it('shows why the server refused', async () => {
    const user = userEvent.setup();
    show('draft', ['author'], {
      'POST /posts/7/submit': () => ({
        status: 422,
        code: 'ERR_VALIDATION',
        fields: { body: 'Write something before sending it on.' },
      }),
    });
    await user.click(screen.getByRole('button', { name: 'Send for review' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Write something before sending it on.');
  });

  it('asks before deleting', async () => {
    const user = userEvent.setup();
    const { calls, onDeleted } = show('draft', ['author'], { 'DELETE /posts/7': () => ({ data: null }) });
    await user.click(screen.getByRole('button', { name: 'Delete post' }));
    expect(calls['DELETE /posts/7']).toBeUndefined();
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }));

    await waitFor(() => expect(onDeleted).toHaveBeenCalled());
  });
});
