import { mkdtemp, writeFile, mkdir } from 'node:fs/promises';
import { createServer, request } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from './app.mjs';

const listen = (server) =>
  new Promise((done) => server.listen(0, '127.0.0.1', () => done(`http://127.0.0.1:${server.address().port}`)));

const raw = (base, path) =>
  new Promise((done) => {
    request(base, { path }, (response) => {
      let body = '';
      response.on('data', (chunk) => (body += chunk));
      response.on('end', () => done({ status: response.statusCode, body }));
    }).end();
  });

describe('web server', () => {
  let base;
  const servers = [];
  const seen = [];

  beforeAll(async () => {
    const folder = await mkdtemp(join(tmpdir(), 'blog-web-'));
    const root = join(folder, 'client');
    await mkdir(join(root, 'assets'), { recursive: true });
    await writeFile(join(root, 'assets', 'app.js'), 'ok');
    await writeFile(join(folder, 'secret.txt'), 'private');

    const api = createServer((incoming, outgoing) => {
      seen.push({ url: incoming.url, authorization: incoming.headers.authorization });
      outgoing.writeHead(201, { 'Content-Type': 'application/json' }).end('{"data":1}');
    });
    const apiUrl = await listen(api);
    const web = createApp({
      root,
      env: { API_URL: apiUrl, APP_URL: 'http://blog.test', KEYCLOAK_URL: 'https://sso.test' },
      render: async (incoming) =>
        new Response(`${incoming.url} ${incoming.headers.get('x-csp-nonce')}`, {
          status: incoming.url.endsWith('/gone') ? 404 : 200,
        }),
    });
    base = await listen(web);
    servers.push(api, web);
  });

  afterAll(() => servers.forEach((server) => server.close()));

  it('renders pages with a fresh nonce that the policy allows, ignoring a forged one', async () => {
    const response = await fetch(`${base}/articles/demo`, { headers: { 'x-csp-nonce': 'forged' } });
    const [url, nonce] = (await response.text()).split(' ');

    expect(url).toBe('http://blog.test/articles/demo');
    expect(nonce).not.toBe('forged');
    expect(response.headers.get('content-security-policy')).toContain(`'nonce-${nonce}'`);
    expect(response.headers.get('content-security-policy')).toContain('connect-src \'self\' https://sso.test/');
    expect(response.headers.get('x-robots-tag')).toBeNull();
  });

  it('keeps the status of the page and hides the studio from crawlers', async () => {
    expect((await fetch(`${base}/gone`)).status).toBe(404);
    expect((await fetch(`${base}/studio`)).headers.get('x-robots-tag')).toBe('noindex');
  });

  it('serves built files and nothing outside them', async () => {
    const asset = await fetch(`${base}/assets/app.js`);

    expect(await asset.text()).toBe('ok');
    expect(asset.headers.get('cache-control')).toContain('immutable');
    for (const path of ['/../secret.txt', '/assets/..%2f..%2fsecret.txt', '/%2e%2e/secret.txt', '//evil.test/x']) {
      expect((await raw(base, path)).body).not.toContain('private');
    }
  });

  it('passes API calls through with their token', async () => {
    const response = await fetch(`${base}/api/posts?page=2`, {
      method: 'POST',
      headers: { Authorization: 'Bearer demo' },
      body: '{}',
    });

    expect(response.status).toBe(201);
    expect(seen.at(-1)).toEqual({ url: '/api/posts?page=2', authorization: 'Bearer demo' });
  });

  it('tells the browser where to sign in', async () => {
    expect(await (await fetch(`${base}/config.json`)).json()).toEqual({
      keycloakUrl: 'https://sso.test',
      keycloakRealm: 'seanard-portfolio',
      keycloakClientId: 'blog-web',
    });
  });

  it('refuses writes to pages', async () => {
    expect((await fetch(`${base}/`, { method: 'POST' })).status).toBe(405);
  });
});
