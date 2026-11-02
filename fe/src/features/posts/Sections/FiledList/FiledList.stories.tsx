import type { Meta, StoryObj } from '@storybook/react-vite';
import { demoArticle } from '@/test/demo';
import { withRouter } from '@/test/router';
import { FiledList } from './FiledList';

const meta = {
  title: 'Posts/FiledList',
  component: FiledList,
  decorators: [(Story) => withRouter(<Story />)],
  args: { kind: 'Section', name: 'Guides', result: { articles: [demoArticle()], page: 1, pages: 1 } },
} satisfies Meta<typeof FiledList>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
export const Empty: StoryObj<typeof meta> = { args: { result: { articles: [], page: 1, pages: 1 } } };
