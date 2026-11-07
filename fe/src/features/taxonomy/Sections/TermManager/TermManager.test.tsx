import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mockApi, renderStudio, type Handlers } from '@/test/studio';
import { TermManager } from './TermManager';

const list: Handlers = { 'GET /tags': () => ({ data: [{ id: 3, name: 'Writing', slug: 'writing' }] }) };

const show = (handlers: Handlers) => {
  const calls = mockApi({ ...list, ...handlers });
  renderStudio(<TermManager title="Tags" singular="tag" path="/tags" removal="Posts lose this tag." />, ['editor']);
  return calls;
};

describe('term manager', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('adds, renames, and deletes after asking', async () => {
    const user = userEvent.setup();
    const calls = show({
      'POST /tags': () => ({ status: 201, data: {} }),
      'PATCH /tags/3': () => ({ data: {} }),
      'DELETE /tags/3': () => ({ data: null }),
    });

    await user.type(await screen.findByLabelText('Add a tag'), 'Release');
    await user.click(screen.getByRole('button', { name: 'Add' }));
    await waitFor(() => expect(calls['POST /tags']).toEqual([{ name: 'Release' }]));

    await user.click(await screen.findByRole('button', { name: 'Rename Writing' }));
    await user.type(screen.getByLabelText('New name for Writing'), ' tips');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(calls['PATCH /tags/3']).toEqual([{ name: 'Writing tips' }]));

    await user.click(await screen.findByRole('button', { name: 'Delete Writing' }));
    expect(calls['DELETE /tags/3']).toBeUndefined();
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(calls['DELETE /tags/3']).toHaveLength(1));
  });

  it('shows a name clash on the field', async () => {
    const user = userEvent.setup();
    show({ 'POST /tags': () => ({ status: 409, code: 'ERR_CONFLICT', message: 'That name is already used.' }) });

    await user.type(await screen.findByLabelText('Add a tag'), 'writing');
    await user.click(screen.getByRole('button', { name: 'Add' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('That name is already used.');
    expect(screen.getByLabelText('Add a tag')).toHaveValue('writing');
  });
});
