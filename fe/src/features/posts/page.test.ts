import { describe, expect, it } from 'vitest';
import { pageCount, pageFrom } from './page';

describe('paging', () => {
  it('keeps only pages after the first', () => {
    expect([pageFrom('3'), pageFrom(1), pageFrom('x'), pageFrom(-2), pageFrom(2.5)]).toEqual([
      3,
      undefined,
      undefined,
      undefined,
      undefined,
    ]);
  });

  it('counts at least one page', () => {
    expect([pageCount(0), pageCount(10), pageCount(11)]).toEqual([1, 1, 2]);
  });
});
