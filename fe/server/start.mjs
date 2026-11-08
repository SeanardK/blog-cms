import { fileURLToPath } from 'node:url';
import handler from '../dist/server/server.js';
import { createApp } from './app.mjs';

const server = createApp({
  render: (request) => handler.fetch(request),
  root: fileURLToPath(new URL('../dist/client', import.meta.url)),
  env: process.env,
});

server.headersTimeout = 10_000;
server.requestTimeout = 30_000;
server.listen(Number(process.env.PORT ?? 3000), '0.0.0.0');

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 10_000).unref();
  });
}
