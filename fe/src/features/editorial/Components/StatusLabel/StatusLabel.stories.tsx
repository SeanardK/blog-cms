import type { Meta, StoryObj } from '@storybook/react-vite';
import { StatusLabel } from './StatusLabel';

const meta = {
  title: 'Editorial/StatusLabel',
  component: StatusLabel,
  args: { status: 'draft' },
} satisfies Meta<typeof StatusLabel>;

export default meta;

export const Draft: StoryObj<typeof meta> = {};
export const InReview: StoryObj<typeof meta> = { args: { status: 'in_review' } };
export const Published: StoryObj<typeof meta> = { args: { status: 'published' } };
export const Unpublished: StoryObj<typeof meta> = { args: { status: 'unpublished' } };
