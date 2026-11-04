import { afterEach, describe, expect, it, vi } from 'vitest';
import { request } from './api';
import { setSession } from './session';

const session = { token: async () => 'token-1', login: vi.fn(async () => undefined), logout: vi.fn() };

const answer = (status: number, body: unknown) => {
  const fetcher = vi.fn(async () => new Response(JSON.stringify(body), { status }));
  vi.stubGlobal('fetch', fetcher);
  setSession(session);
  return fetcher;
};

describe('api client', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('sends the token to the same origin', async () => {
    const fetcher = answer(200, { data: 1 });

    expect(await request('/me')).toEqual({ data: 1 });
    expect(fetcher).toHaveBeenCalledWith(
      '/api/me',
      expect.objectContaining({ headers: { Authorization: 'Bearer token-1' } }),
    );
  });

  it('carries field errors and signs in again after a 401', async () => {
    answer(422, { message: 'Check.', code: 'ERR_VALIDATION', fields: { title: 'Required.' } });
    await expect(request('/posts')).rejects.toMatchObject({ status: 422, fields: { title: 'Required.' } });

    answer(401, { message: 'Sign in.', code: 'ERR_UNAUTHORIZED' });
    await expect(request('/posts')).rejects.toMatchObject({ status: 401 });
    expect(session.login).toHaveBeenCalledOnce();
  });
});
