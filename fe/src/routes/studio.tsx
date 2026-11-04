import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createFileRoute, Outlet } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { BaseButton } from '@/components/BaseButton';
import { StatusMessage } from '@/components/StatusMessage';
import { AccountContext, StudioShell, type Account } from '@/features/auth';
import { request } from '@/lib/api';
import { startKeycloak } from '@/lib/keycloak';
import { setSession, type AuthSession } from '@/lib/session';

export const Route = createFileRoute('/studio')({
  ssr: false,
  head: () => ({ meta: [{ title: 'Studio - Margin' }, { name: 'robots', content: 'noindex' }] }),
  component: Studio,
});

const queries = new QueryClient({ defaultOptions: { queries: { retry: 1 } } });

function Studio() {
  const [signedIn, setSignedIn] = useState<{ account: Account; session: AuthSession } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let left = false;
    startKeycloak()
      .then(async (session) => {
        setSession(session);
        const { data } = await request<Account>('/me');
        if (!left) setSignedIn({ account: data, session });
      })
      .catch(() => {
        if (!left) setFailed(true);
      });
    return () => {
      left = true;
    };
  }, []);

  if (failed) {
    return (
      <main>
        <StatusMessage alert title="Sign in is not available" text="Check the connection and try again.">
          <BaseButton onClick={() => window.location.reload()}>Try again</BaseButton>
        </StatusMessage>
      </main>
    );
  }
  if (!signedIn) return <p role="status" className="p-10 text-center text-muted">Signing in</p>;
  return (
    <QueryClientProvider client={queries}>
      <AccountContext value={signedIn.account}>
        <StudioShell account={signedIn.account} signOut={() => void signedIn.session.logout()}>
          <Outlet />
        </StudioShell>
      </AccountContext>
    </QueryClientProvider>
  );
}
