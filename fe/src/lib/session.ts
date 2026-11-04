export interface AuthSession {
  token: () => Promise<string>;
  login: () => Promise<unknown>;
  logout: () => Promise<unknown>;
}

let current: AuthSession | null = null;

export const setSession = (session: AuthSession) => {
  current = session;
};

export function sessionClient(): AuthSession {
  if (!current) throw new Error('Sign in has not started.');
  return current;
}
