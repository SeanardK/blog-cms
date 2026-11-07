import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { AccountContext } from '@/features/auth';
import { demoPost } from '@/test/demo-post';
import type { Post } from '../../types';
import { WorkflowPanel } from './WorkflowPanel';

const meta = {
  title: 'Editorial/WorkflowPanel',
  component: WorkflowPanel,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <AccountContext value={{ id: 'demo-editor', name: 'Demo Ana', roles: ['editor'] }}>
          <div className="max-w-xs">
            <Story />
          </div>
        </AccountContext>
      </QueryClientProvider>
    ),
  ],
  args: { post: demoPost({ status: 'in_review' }) as Post, dirty: false, onDeleted: () => undefined },
} satisfies Meta<typeof WorkflowPanel>;

export default meta;

export const InReview: StoryObj<typeof meta> = {};
export const Published: StoryObj<typeof meta> = { args: { post: demoPost({ status: 'published' }) as Post } };
export const UnsavedChanges: StoryObj<typeof meta> = { args: { dirty: true } };
