import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { BaseButton } from '@/components/BaseButton';
import { BrandMark } from '@/components/BrandMark';
import { StatusMessage } from '@/components/StatusMessage';
import { isEditor, mayWrite, type Account } from '../../account';

const item = 'flex shrink-0 items-center rounded-control px-2.5 py-2 whitespace-nowrap text-muted hover:text-fg';
const active = { className: 'bg-raise !text-fg' };

interface Props {
  account: Account;
  signOut: () => void;
  children: ReactNode;
}

export function StudioShell({ account, signOut, children }: Props) {
  if (!mayWrite(account)) {
    return (
      <main>
        <StatusMessage
          title="This account cannot write yet"
          text="Ask an administrator for the author or editor role, then sign in again."
        >
          <BaseButton onClick={signOut}>Sign out</BaseButton>
        </StatusMessage>
      </main>
    );
  }
  return (
    <div className="md:grid md:min-h-screen md:grid-cols-[224px_minmax(0,1fr)]">
      <header className="flex items-center gap-1 overflow-x-auto border-b border-line bg-panel p-2.5 md:flex-col md:items-stretch md:border-r md:border-b-0 md:px-3.5 md:py-4">
        <Link to="/" className="mr-1 shrink-0 md:mx-2 md:mb-4" aria-label="Margin, public site">
          <BrandMark />
        </Link>
        <nav aria-label="Studio" className="flex gap-1 md:flex-col">
          <Link to="/studio" activeOptions={{ exact: true, includeSearch: true }} activeProps={active} className={item}>
            Posts
          </Link>
          {isEditor(account) && (
            <>
              <Link to="/studio" search={{ status: 'in_review' }} activeOptions={{ includeSearch: true }} activeProps={active} className={item}>
                Review queue
              </Link>
              <Link to="/studio/terms" activeProps={active} className={item}>
                Sections and tags
              </Link>
            </>
          )}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-3 md:mt-auto md:ml-0 md:border-t md:border-line md:px-2 md:pt-3.5">
          <p className="hidden min-w-0 grow text-[13px] md:block">
            <span className="block truncate">{account.name}</span>
            <span className="text-muted">{isEditor(account) ? 'editor' : 'author'}</span>
          </p>
          <BaseButton onClick={signOut}>Sign out</BaseButton>
        </div>
      </header>
      <main className="min-w-0">{children}</main>
    </div>
  );
}
