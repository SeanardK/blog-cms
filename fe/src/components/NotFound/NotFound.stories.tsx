import type { Meta, StoryObj } from '@storybook/react-vite';
import { withRouter } from '@/test/router';
import { NotFound } from './NotFound';

const meta = {
  title: 'Components/NotFound',
  component: NotFound,
  decorators: [(Story) => withRouter(<Story />)],
} satisfies Meta<typeof NotFound>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
