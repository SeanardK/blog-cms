import type { Post } from './types';

export interface Draft {
  title: string;
  body: string;
  excerpt: string;
  coverUrl: string;
  categoryId: number | null;
  tagIds: number[];
}

export const draftOf = (post: Post | null): Draft => ({
  title: post?.title ?? '',
  body: post?.body ?? '',
  excerpt: post?.excerpt ?? '',
  coverUrl: post?.coverUrl ?? '',
  categoryId: post?.category?.id ?? null,
  tagIds: post?.tags.map((tag) => tag.id) ?? [],
});

const comparable = (draft: Draft) =>
  JSON.stringify({
    ...draft,
    title: draft.title.trim(),
    excerpt: draft.excerpt.trim(),
    coverUrl: draft.coverUrl.trim(),
    tagIds: [...draft.tagIds].sort((a, b) => a - b),
  });

export const differs = (a: Draft, b: Draft) => comparable(a) !== comparable(b);
