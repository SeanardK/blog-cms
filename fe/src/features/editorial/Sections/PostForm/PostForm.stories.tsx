import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { demoPost } from '@/test/demo-post';
import { withRouter } from '@/test/router';
import type { Post } from '../../types';
import { PostForm } from './PostForm';

const meta = {
  title: 'Editorial/PostForm',
  component: PostForm,
  parameters: { layout: 'fullscreen' },
  decorators: [(Story) => withRouter(<QueryClientProvider client={new QueryClient()}>{<Story />}</QueryClientProvider>)],
  args: {
    post: demoPost() as Post,
    sections: [{ id: 1, name: 'Guides', slug: 'guides' }],
    tags: [{ id: 1, name: 'Writing', slug: 'writing' }],
    editable: true,
  },
} satisfies Meta<typeof PostForm>;

export default meta;

export const Editable: StoryObj<typeof meta> = {};
export const ReadOnly: StoryObj<typeof meta> = { args: { editable: false } };
export const New: StoryObj<typeof meta> = { args: { post: null } };
