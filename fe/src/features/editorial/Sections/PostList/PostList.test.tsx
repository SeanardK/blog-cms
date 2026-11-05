import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { demoPost, mockApi, renderStudio } from '@/test/studio';
import { PostList } from './PostList';

describe('post list', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('lists posts with their status in words and links to the editor', async () => {
    mockApi({ 'GET /posts?limit=20&page=1': () => ({ data: [demoPost()], meta: { total: 1 } }) });
    renderStudio(<PostList />);

    expect(await screen.findByRole('link', { name: 'Demo: draft' })).toHaveAttribute('href', '/studio/posts/7');
    expect(screen.getByRole('listitem')).toHaveTextContent('Draft');
    expect(screen.getByRole('link', { name: 'All' })).toHaveAttribute('aria-current', 'page');
  });

  it('asks for one status', async () => {
    const calls = mockApi({
      'GET /posts?limit=20&page=1&status=in_review': () => ({ data: [], meta: { total: 0 } }),
    });
    renderStudio(<PostList status="in_review" />);

    expect(await screen.findByText('No posts here')).toBeInTheDocument();
    expect(Object.keys(calls)).toHaveLength(1);
  });

  it('explains a failure and offers to try again', async () => {
    mockApi({ 'GET /posts?limit=20&page=1': () => ({ status: 500, message: 'Something went wrong.' }) });
    renderStudio(<PostList />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong.');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });
});
