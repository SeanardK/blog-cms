import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { demoPost, mockApi, renderStudio, type Handlers } from '@/test/studio';
import { PostEditor } from './PostEditor';

const terms: Handlers = {
  'GET /categories': () => ({ data: [{ id: 1, name: 'Guides', slug: 'guides' }] }),
  'GET /tags': () => ({ data: [{ id: 2, name: 'Writing', slug: 'writing' }] }),
};

describe('post editor', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('creates a draft with what was chosen', async () => {
    const user = userEvent.setup();
    const created = vi.fn();
    const calls = mockApi({ ...terms, 'POST /posts': () => ({ status: 201, data: demoPost() }) });
    renderStudio(<PostEditor id={null} onCreated={created} />);

    await user.type(await screen.findByLabelText('Title'), 'Demo title');
    await user.type(screen.getByLabelText('Body in Markdown'), 'Text');
    await user.selectOptions(screen.getByLabelText('Section'), 'Guides');
    await user.click(screen.getByLabelText('Writing'));
    await user.click(screen.getByRole('button', { name: 'Create draft' }));

    await waitFor(() => expect(created).toHaveBeenCalled());
    expect(calls['POST /posts']?.[0]).toEqual({
      title: 'Demo title',
      body: 'Text',
      excerpt: '',
      coverUrl: '',
      categoryId: 1,
      tagIds: [2],
    });
  });

  it('saves only after a change and shows field errors without losing the text', async () => {
    const user = userEvent.setup();
    mockApi({
      ...terms,
      'GET /posts/7': () => ({ data: demoPost() }),
      'PATCH /posts/7': () => ({
        status: 422,
        code: 'ERR_VALIDATION',
        fields: { coverUrl: 'Use an https address.' },
      }),
    });
    renderStudio(<PostEditor id={7} />);

    const save = await screen.findByRole('button', { name: 'Save' });
    expect(save).toBeDisabled();
    await user.type(screen.getByLabelText('Cover image address'), 'https://x');
    expect(screen.getByRole('status')).toHaveTextContent('Unsaved changes');
    await user.click(save);

    expect(await screen.findByText('Use an https address.')).toBeInTheDocument();
    expect(screen.getByLabelText('Cover image address')).toHaveValue('https://x');
  });

  it('previews the body as the server renders it', async () => {
    const user = userEvent.setup();
    mockApi({
      ...terms,
      'GET /posts/7': () => ({ data: demoPost() }),
      'POST /posts/preview': () => ({ data: { html: '<p><strong>rendered</strong></p>' } }),
    });
    renderStudio(<PostEditor id={7} />);

    await user.click(await screen.findByRole('button', { name: 'Preview' }));

    expect(await screen.findByText('rendered')).toBeInTheDocument();
  });

  it('is read only when the post is with an editor', async () => {
    mockApi({
      ...terms,
      'GET /posts/7': () => ({ data: demoPost({ status: 'in_review', reviewNote: 'Demo note' }) }),
    });
    renderStudio(<PostEditor id={7} />);

    expect(await screen.findByLabelText('Title')).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Save' })).not.toBeInTheDocument();
    expect(screen.getByText('Demo note')).toBeInTheDocument();
  });
});
