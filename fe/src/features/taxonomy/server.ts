import { createServerFn } from '@tanstack/react-start';
import { fromBackend } from '@/lib/backend';
import type { Section, Tag } from './types';

export const listTerms = createServerFn({ method: 'GET' }).handler(async () => {
  const [sections, tags] = await Promise.all([
    fromBackend<Section[]>('/categories'),
    fromBackend<Tag[]>('/tags'),
  ]);
  return { sections: sections.data, tags: tags.data };
});
