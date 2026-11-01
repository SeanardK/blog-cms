import type { Meta, StoryObj } from '@storybook/react-vite';
import { StatusMessage } from './StatusMessage';

const meta = {
  title: 'Components/StatusMessage',
  component: StatusMessage,
  args: { title: 'Nothing here yet', text: 'Demo explanation.' },
} satisfies Meta<typeof StatusMessage>;

export default meta;

export const Empty: StoryObj<typeof meta> = {};
export const Failure: StoryObj<typeof meta> = { args: { title: 'Could not load', alert: true } };
