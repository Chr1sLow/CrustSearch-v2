import { describe, expect, it } from 'vitest';
import { readableAddress } from './readableAddress.ts';

describe('readableAddress', () => {
  it.each([
    ['https://www.bbc.com/', 'bbc.com'],
    ['https://en.wikipedia.org/wiki/Music_video', 'en.wikipedia.org/wiki/Music_video'],
    ['https://ja.wikipedia.org/wiki/%E3%83%91%E3%83%B3', 'ja.wikipedia.org/wiki/パン'],
    ['https://example.com:8080/search?q=a%20b', 'example.com:8080/search?q=a b'],
    ['https://example.com/100%', 'https://example.com/100%'],
    ['not an address', 'not an address'],
  ])('shows %s as %s', (url, shown) => {
    expect(readableAddress(url)).toBe(shown);
  });
});
