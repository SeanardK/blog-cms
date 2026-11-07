import type { Meta, StoryObj } from '@storybook/react-vite';
import { ConfirmDialog } from './ConfirmDialog';

const meta = {
  title: 'Components/ConfirmDialog',
  component: ConfirmDialog,
  args: {
    title: 'Delete this demo?',
    message: 'This cannot be undone.',
    action: 'Delete',
    onConfirm: () => undefined,
    onClose: () => undefined,
  },
} satisfies Meta<typeof ConfirmDialog>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
export const Pending: StoryObj<typeof meta> = { args: { pending: true } };
