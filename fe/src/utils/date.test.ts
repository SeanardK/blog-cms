import { describe, expect, it } from 'vitest';
import { dayOf, longDate, monthYearOf, shortDate } from './date';

describe('dates', () => {
  it('reads the same on the server and in any browser time zone', () => {
    const iso = '2026-11-12T23:30:00Z';

    expect([longDate(iso), shortDate(iso), dayOf(iso), monthYearOf(iso)]).toEqual([
      '12 November 2026',
      '12 November',
      '12',
      'November 2026',
    ]);
  });
});
