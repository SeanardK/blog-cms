import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { withRouter } from '@/test/router';
import type { Account } from '../../account';
import { StudioShell } from './StudioShell';

const account = (roles: Account['roles']) => ({ id: 'demo', name: 'Demo Person', roles });

const show = (roles: Account['roles'], signOut = vi.fn()) =>
  render(
    withRouter(
      <StudioShell account={account(roles)} signOut={signOut}>
        <p>studio content</p>
      </StudioShell>,
    ),
  );

describe('studio shell', () => {
  it('offers the review queue and taxonomy to editors only', () => {
    const view = show(['author']);
    expect(screen.queryByRole('link', { name: 'Review queue' })).not.toBeInTheDocument();
    view.unmount();

    show(['editor']);
    expect(screen.getByRole('link', { name: 'Review queue' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sections and tags' })).toBeInTheDocument();
  });

  it('shows nothing of the studio to an account without a role', async () => {
    const signOut = vi.fn();
    show([], signOut);

    expect(screen.queryByText('studio content')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(signOut).toHaveBeenCalled();
  });
});
