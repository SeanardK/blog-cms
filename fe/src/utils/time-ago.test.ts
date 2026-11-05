import { describe, expect, it } from 'vitest';
import { timeAgo } from './time-ago';

const now = Date.parse('2026-11-10T12:00:00Z');

describe('time ago', () => {
  it.each([
    ['2026-11-10T11:59:40Z', 'just now'],
    ['2026-11-10T11:55:00Z', '5 min ago'],
    ['2026-11-10T10:00:00Z', '2 hr ago'],
    ['2026-11-09T12:00:00Z', 'yesterday'],
  ])('describes %s', (iso, text) => {
    expect(timeAgo(iso, now)).toBe(text);
  });
});
