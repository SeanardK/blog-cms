import type { Meta, StoryObj } from '@storybook/react-vite';
import { BaseButton } from './BaseButton';

const meta = {
  title: 'Components/BaseButton',
  component: BaseButton,
  args: { children: 'Demo action' },
} satisfies Meta<typeof BaseButton>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
export const Primary: StoryObj<typeof meta> = { args: { variant: 'primary' } };
export const Danger: StoryObj<typeof meta> = { args: { variant: 'danger' } };
export const Disabled: StoryObj<typeof meta> = { args: { disabled: true } };
