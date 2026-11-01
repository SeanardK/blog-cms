export const pageSize = 10;

export function pageFrom(value: unknown): number | undefined {
  const page = Number(value);
  return Number.isInteger(page) && page > 1 && page <= 100_000 ? page : undefined;
}

export const pageCount = (total: number) => Math.max(1, Math.ceil(total / pageSize));
