import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { vi } from 'vitest';
import { AccountContext, type Account } from '@/features/auth';
import { setSession } from '@/lib/session';
import { withRouter } from './router';

export interface Reply {
  status?: number;
  data?: unknown;
  meta?: unknown;
  code?: string;
  message?: string;
  fields?: Record<string, string>;
}

export type Handlers = Record<string, (body: Record<string, unknown> | undefined) => Reply>;

export function mockApi(handlers: Handlers) {
  const calls: Record<string, (Record<string, unknown> | undefined)[]> = {};
  setSession({ token: async () => 'token-1', login: async () => undefined, logout: async () => undefined });
  vi.stubGlobal('fetch', async (input: string, init: RequestInit = {}) => {
    const key = `${init.method ?? 'GET'} ${input.replace(/^\/api/, '')}`;
    const body = init.body ? JSON.parse(String(init.body)) : undefined;
    (calls[key] ??= []).push(body);
    const handler = handlers[key];
    if (!handler) throw new Error(`No route for ${key}`);
    const { status = 200, message = 'ok', ...rest } = handler(body);
    return new Response(JSON.stringify({ message, ...rest }), { status });
  });
  return calls;
}

export function renderStudio(children: ReactNode, roles: Account['roles'] = ['author'], id = 'demo-me') {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    withRouter(
      <QueryClientProvider client={client}>
        <AccountContext value={{ id, name: 'Demo Me', roles }}>{children}</AccountContext>
      </QueryClientProvider>,
    ),
  );
}

export const demoPost = (over: Record<string, unknown> = {}) => ({
  id: 7,
  title: 'Demo: draft',
  slug: 'demo-draft',
  status: 'draft',
  author: { id: 'demo-me', name: 'Demo Me' },
  category: null,
  tags: [],
  body: 'Demo body',
  excerpt: '',
  coverUrl: '',
  reviewNote: '',
  createdAt: '2026-11-01T00:00:00Z',
  updatedAt: '2026-11-01T00:00:00Z',
  publishedAt: null,
  ...over,
});
