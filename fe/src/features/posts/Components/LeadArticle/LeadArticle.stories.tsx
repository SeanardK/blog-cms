import type { Meta, StoryObj } from '@storybook/react-vite';
import { demoArticle } from '@/test/demo';
import { withRouter } from '@/test/router';
import { LeadArticle } from './LeadArticle';

const meta = {
  title: 'Posts/LeadArticle',
  component: LeadArticle,
  decorators: [(Story) => withRouter(<Story />)],
  args: { article: demoArticle() },
} satisfies Meta<typeof LeadArticle>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
export const WithoutSection: StoryObj<typeof meta> = { args: { article: demoArticle({ category: null }) } };
