import type { Meta, StoryObj } from '@storybook/react-vite';
import { StatusTrack } from './StatusTrack';

const meta = {
  title: 'Editorial/StatusTrack',
  component: StatusTrack,
  args: { status: 'draft' },
} satisfies Meta<typeof StatusTrack>;

export default meta;

export const Draft: StoryObj<typeof meta> = {};
export const InReview: StoryObj<typeof meta> = { args: { status: 'in_review' } };
export const Published: StoryObj<typeof meta> = { args: { status: 'published' } };
export const Unpublished: StoryObj<typeof meta> = { args: { status: 'unpublished' } };
