import { describe, expect, it } from 'vitest';
import type { Account } from '@/features/auth';
import { demoPost } from '@/test/studio';
import { mayDelete, mayEdit } from './policy';
import type { Post } from './types';

const author: Account = { id: 'demo-me', name: 'Me', roles: ['author'] };
const editor: Account = { id: 'demo-ed', name: 'Ed', roles: ['editor'] };
const post = (over: Record<string, unknown>) => demoPost(over) as Post;

describe('what an account may do', () => {
  it('lets authors change only their own drafts', () => {
    expect(mayEdit(author, post({}))).toBe(true);
    expect(mayEdit(author, post({ status: 'in_review' }))).toBe(false);
    expect(mayEdit(author, post({ author: { id: 'other', name: 'O' } }))).toBe(false);
    expect(mayEdit(editor, post({ status: 'published' }))).toBe(true);
  });

  it('keeps authors from deleting anything that was once public', () => {
    expect(mayDelete(author, post({}))).toBe(true);
    expect(mayDelete(author, post({ publishedAt: '2026-11-01T00:00:00Z' }))).toBe(false);
    expect(mayDelete(editor, post({ publishedAt: '2026-11-01T00:00:00Z' }))).toBe(true);
  });
});
