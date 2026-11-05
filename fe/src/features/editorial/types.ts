export const statuses = ['draft', 'in_review', 'published', 'unpublished'] as const;

export type Status = (typeof statuses)[number];

export const statusNames: Record<Status, string> = {
  draft: 'Draft',
  in_review: 'In review',
  published: 'Published',
  unpublished: 'Unpublished',
};

export interface Term {
  id: number;
  name: string;
  slug: string;
}

export interface PostItem {
  id: number;
  title: string;
  slug: string;
  status: Status;
  author: { id: string; name: string };
  category: Term | null;
  updatedAt: string;
  publishedAt: string | null;
}

export interface Post extends PostItem {
  body: string;
  excerpt: string;
  coverUrl: string;
  tags: Term[];
  reviewNote: string;
  createdAt: string;
}
