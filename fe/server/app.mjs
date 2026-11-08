import { randomBytes } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer, request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { extname, join, resolve, sep } from 'node:path';
import { Readable } from 'node:stream';

const types = {
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};
const maxProxyBytes = 256 * 1024;

export function securityHeaders(nonce, keycloakUrl, path) {
  const policy = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}'`,
    "img-src 'self' https: data:",
    "font-src 'self' data:",
    `connect-src 'self' ${keycloakUrl}/`,
    `frame-src ${keycloakUrl}/`,
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join('; ');
  const headers = {
    'Content-Security-Policy': policy,
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  };
  if (path === '/studio' || path.startsWith('/studio/')) headers['X-Robots-Tag'] = 'noindex';
  return headers;
}

async function staticFile(root, path) {
  let decoded;
  try {
    decoded = decodeURIComponent(path);
  } catch {
    return null;
  }
  const file = resolve(join(root, decoded));
  if (!file.startsWith(resolve(root) + sep) || decoded.includes('\0')) return null;
  const info = await stat(file).catch(() => null);
  return info?.isFile() ? file : null;
}

function proxy(apiUrl, incoming, outgoing) {
  const target = new URL(incoming.url, apiUrl);
  const length = Number(incoming.headers['content-length'] ?? 0);
  if (length > maxProxyBytes || incoming.headers['transfer-encoding']) {
    outgoing.writeHead(413, { 'Content-Type': 'application/json' });
    outgoing.end(JSON.stringify({ message: 'The request is too large.', code: 'ERR_TOO_LARGE' }));
    return;
  }
  const forwarded = [incoming.headers['x-forwarded-for'], incoming.socket.remoteAddress].filter(Boolean).join(', ');
  const send = target.protocol === 'https:' ? httpsRequest : httpRequest;
  const upstream = send(
    target,
    {
      method: incoming.method,
      headers: { ...incoming.headers, host: target.host, 'x-forwarded-for': forwarded },
      timeout: 30_000,
    },
    (response) => {
      outgoing.writeHead(response.statusCode ?? 502, response.headers);
      response.pipe(outgoing);
    },
  );
  upstream.on('timeout', () => upstream.destroy(new Error('timeout')));
  upstream.on('error', () => {
    if (outgoing.headersSent) return outgoing.destroy();
    outgoing.writeHead(502, { 'Content-Type': 'application/json' });
    outgoing.end(JSON.stringify({ message: 'The service is not ready.', code: 'ERR_UNAVAILABLE' }));
  });
  incoming.pipe(upstream);
}

export function createApp({ render, root, env }) {
  const apiUrl = env.API_URL ?? 'http://127.0.0.1:3500';
  const appUrl = env.APP_URL ?? 'http://localhost:3000';
  const keycloakUrl = env.KEYCLOAK_URL ?? 'http://localhost:8380';
  const config = JSON.stringify({
    keycloakUrl,
    keycloakRealm: env.KEYCLOAK_REALM ?? 'seanard-portfolio',
    keycloakClientId: env.KEYCLOAK_CLIENT_ID ?? 'blog-web',
  });

  return createServer(async (incoming, outgoing) => {
    try {
      const url = new URL(`.${incoming.url.startsWith('/') ? incoming.url : '/'}`, new URL('/', appUrl));
      if (url.pathname.startsWith('/api/')) return proxy(apiUrl, incoming, outgoing);

      const nonce = randomBytes(16).toString('base64');
      for (const [name, value] of Object.entries(securityHeaders(nonce, keycloakUrl, url.pathname))) {
        outgoing.setHeader(name, value);
      }
      const reading = incoming.method === 'GET' || incoming.method === 'HEAD';
      if (!reading) return outgoing.writeHead(405, { Allow: 'GET, HEAD' }).end();

      if (url.pathname === '/config.json') {
        return outgoing
          .writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
          .end(config);
      }
      const file = await staticFile(root, url.pathname);
      if (file) {
        outgoing.writeHead(200, {
          'Content-Type': types[extname(file)] ?? 'application/octet-stream',
          'Cache-Control': url.pathname.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
        });
        if (incoming.method === 'HEAD') return outgoing.end();
        return createReadStream(file).pipe(outgoing);
      }

      const headers = new Headers();
      for (const [name, value] of Object.entries(incoming.headers)) {
        if (typeof value === 'string') headers.set(name, value);
      }
      headers.set('x-csp-nonce', nonce);
      const response = await render(new Request(url, { method: incoming.method, headers }));
      outgoing.statusCode = response.status;
      response.headers.forEach((value, name) => outgoing.setHeader(name, value));
      if (!response.body || incoming.method === 'HEAD') return outgoing.end();
      Readable.fromWeb(response.body).pipe(outgoing);
    } catch (error) {
      console.error('request failed', error);
      if (!outgoing.headersSent) outgoing.writeHead(500, { 'Content-Type': 'text/plain' });
      outgoing.end('Something went wrong.');
    }
  });
}
