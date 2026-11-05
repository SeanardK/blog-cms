import { statuses, type Status } from './types';

export interface ListSearch {
  status?: Status;
  page?: number;
}

export function listSearch(search: Record<string, unknown>): ListSearch {
  const page = Number(search.page);
  return {
    status: statuses.find((status) => status === search.status),
    page: Number.isInteger(page) && page > 1 && page <= 100_000 ? page : undefined,
  };
}
