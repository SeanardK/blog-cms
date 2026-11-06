import type { Meta, StoryObj } from '@storybook/react-vite';
import { Field } from './Field';

const meta = {
  title: 'Components/Field',
  component: Field,
  args: { label: 'Demo field', value: 'Demo value', onValue: () => undefined },
} satisfies Meta<typeof Field>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
export const WithError: StoryObj<typeof meta> = { args: { error: 'Use 1 to 200 characters.' } };
export const Disabled: StoryObj<typeof meta> = { args: { disabled: true } };
