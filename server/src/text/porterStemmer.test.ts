import { describe, expect, it } from 'vitest';
import expected from '../../test/fixtures/nltk.json' with { type: 'json' };
import { stem } from './porterStemmer.ts';

describe('stem', () => {
  it('stems every sample word exactly as NLTK does in the crawler', () => {
    const wrong = Object.entries(expected.stems)
      .map(([word, stemmed]) => ({ word, stemmed, actual: stem(word) }))
      .filter(({ stemmed, actual }) => actual !== stemmed);

    expect(Object.keys(expected.stems).length).toBeGreaterThan(3000);
    expect(wrong).toEqual([]);
  });

  it('follows NLTK where it differs from the published Porter algorithm', () => {
    expect(['news', 'play', 'dying', 'geology', 'fly'].map(stem)).toEqual(['news', 'play', 'die', 'geolog', 'fli']);
  });
});
