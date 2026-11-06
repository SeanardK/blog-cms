import { isEditor, type Account } from '@/features/auth';
import type { Post } from './types';

export const mayEdit = (account: Account, post: Post) =>
  isEditor(account) || (post.author.id === account.id && post.status === 'draft');

export const mayDelete = (account: Account, post: Post) =>
  isEditor(account) || (mayEdit(account, post) && post.publishedAt === null);
