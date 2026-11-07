import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { TermManager } from './TermManager';

const client = (data: unknown) => {
  const queries = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
  queries.setQueryData(['terms', '/tags'], data);
  return queries;
};

const meta = {
  title: 'Taxonomy/TermManager',
  component: TermManager,
  args: { title: 'Tags', singular: 'tag', path: '/tags', removal: 'Posts lose this tag.' },
} satisfies Meta<typeof TermManager>;

export default meta;

export const Default: StoryObj<typeof meta> = {
  decorators: [
    (Story) => (
      <QueryClientProvider client={client([{ id: 1, name: 'Demo tag', slug: 'demo-tag' }])}>
        <Story />
      </QueryClientProvider>
    ),
  ],
};
export const Empty: StoryObj<typeof meta> = {
  decorators: [
    (Story) => (
      <QueryClientProvider client={client([])}>
        <Story />
      </QueryClientProvider>
    ),
  ],
};
