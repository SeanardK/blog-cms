export class BackendError extends Error {
  constructor(public status: number) {
    super(`The server answered ${status}.`);
  }
}

export interface Envelope<T> {
  data: T;
  meta?: { page: number; limit: number; total: number };
}

export async function fromBackend<T>(path: string): Promise<Envelope<T>> {
  const base = process.env.API_URL ?? 'http://127.0.0.1:3500';
  const response = await fetch(`${base}/api${path}`, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new BackendError(response.status);
  return (await response.json()) as Envelope<T>;
}
