import Keycloak from 'keycloak-js';
import type { AuthSession } from './session';

interface RuntimeConfig {
  keycloakUrl: string;
  keycloakRealm: string;
  keycloakClientId: string;
}

let started: Promise<AuthSession> | null = null;

async function connect(): Promise<AuthSession> {
  const response = await fetch('/config.json', { cache: 'no-store' });
  if (!response.ok) throw new Error('Configuration is missing.');
  const config = (await response.json()) as RuntimeConfig;
  const keycloak = new Keycloak({
    url: config.keycloakUrl,
    realm: config.keycloakRealm,
    clientId: config.keycloakClientId,
  });
  await keycloak.init({ onLoad: 'login-required', pkceMethod: 'S256', checkLoginIframe: false });
  return {
    async token() {
      try {
        await keycloak.updateToken(30);
      } catch {
        await keycloak.login();
      }
      return keycloak.token ?? '';
    },
    login: () => keycloak.login(),
    logout: () => keycloak.logout({ redirectUri: `${window.location.origin}/` }),
  };
}

export function startKeycloak() {
  started ??= connect().catch((error: unknown) => {
    started = null;
    throw error;
  });
  return started;
}
