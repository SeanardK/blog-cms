import type { Meta, StoryObj } from '@storybook/react-vite';
import { demoArticle } from '@/test/demo';
import { withRouter } from '@/test/router';
import { ArticleRow } from './ArticleRow';

const meta = {
  title: 'Posts/ArticleRow',
  component: ArticleRow,
  decorators: [(Story) => withRouter(<Story />)],
  args: { article: demoArticle() },
} satisfies Meta<typeof ArticleRow>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
export const WithoutSection: StoryObj<typeof meta> = { args: { article: demoArticle({ category: null }) } };
