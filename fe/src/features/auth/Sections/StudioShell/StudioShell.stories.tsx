import type { Meta, StoryObj } from '@storybook/react-vite';
import { withRouter } from '@/test/router';
import { StudioShell } from './StudioShell';

const meta = {
  title: 'Auth/StudioShell',
  component: StudioShell,
  parameters: { layout: 'fullscreen' },
  decorators: [(Story) => withRouter(<Story />)],
  args: {
    account: { id: 'demo-1', name: 'Demo Ana', roles: ['editor'] },
    signOut: () => undefined,
    children: <p className="p-6">Demo content</p>,
  },
} satisfies Meta<typeof StudioShell>;

export default meta;

export const Editor: StoryObj<typeof meta> = {};
export const Author: StoryObj<typeof meta> = {
  args: { account: { id: 'demo-2', name: 'Demo Budi', roles: ['author'] } },
};
export const NoRole: StoryObj<typeof meta> = {
  args: { account: { id: 'demo-3', name: 'Demo Citra', roles: [] } },
};
