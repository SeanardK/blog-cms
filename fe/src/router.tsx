import { createRouter } from '@tanstack/react-router';
import { NotFound } from '@/components/NotFound';
import { cspNonce } from '@/lib/nonce';
import { routeTree } from './routeTree.gen';

export function getRouter() {
  return createRouter({
    routeTree,
    scrollRestoration: true,
    defaultNotFoundComponent: NotFound,
    ssr: { nonce: cspNonce() },
  });
}
