import { createContext, useContext } from 'react';

export interface Account {
  id: string;
  name: string;
  roles: ('author' | 'editor')[];
}

export const AccountContext = createContext<Account | null>(null);

export function useAccount() {
  const account = useContext(AccountContext);
  if (!account) throw new Error('No account.');
  return account;
}

export const isEditor = (account: Account) => account.roles.includes('editor');
export const mayWrite = (account: Account) => account.roles.length > 0;
