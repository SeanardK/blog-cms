import { isEditor, type Account } from '@/features/auth';
import type { Post } from './types';

export function allowedActions(account: Account, post: Post) {
  const editor = isEditor(account);
  const { status } = post;
  return {
    submit: status === 'draft' && (editor || post.author.id === account.id),
    publish: editor && status !== 'published',
    sendBack: editor && (status === 'in_review' || status === 'unpublished'),
    unpublish: editor && status === 'published',
  };
}
