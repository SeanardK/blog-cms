import { describe, expect, it } from 'vitest';
import { isSlug } from './slug';

describe('slugs', () => {
  it('rejects anything that could leave the article path', () => {
    expect(isSlug('demo-story-2')).toBe(true);
    for (const value of ['', '../posts', 'a/b', 'a?x=1', 'A', 'x'.repeat(221)]) expect(isSlug(value)).toBe(false);
  });
});
