import type { Meta, StoryObj } from '@storybook/react-vite';
import { BrandMark } from './BrandMark';

const meta = { title: 'Components/BrandMark', component: BrandMark } satisfies Meta<typeof BrandMark>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
