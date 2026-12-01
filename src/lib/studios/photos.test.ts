import { describe, expect, it } from 'vitest';
import { findSetIndex, nextPhoto } from './photos';

describe('nextPhoto', () => {
  it('wraps forwards and backwards', () => {
    expect(nextPhoto(2, 3, 1)).toBe(0);
    expect(nextPhoto(0, 3, -1)).toBe(2);
    expect(nextPhoto(1, 3, 1)).toBe(2);
  });
});

describe('findSetIndex', () => {
  it('finds a slug, defaults undefined to the first set, and rejects unknown slugs', () => {
    expect(findSetIndex('the-study')).toBe(7);
    expect(findSetIndex(undefined)).toBe(0);
    expect(findSetIndex('nope')).toBe(-1);
  });
});
