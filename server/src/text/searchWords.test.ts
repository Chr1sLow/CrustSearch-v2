import { describe, expect, it } from 'vitest';
import expected from '../../test/fixtures/nltk.json' with { type: 'json' };
import { searchWords } from './searchWords.ts';

const unique = (words: string[]) => [...new Set(words)];

describe('searchWords', () => {
  it('turns every sample query into the same words as the crawler', () => {
    const wrong = (expected.queries as [string, string[]][])
      .map(([query, words]) => ({ query, words: unique(words), actual: searchWords(query) }))
      .filter(({ words, actual }) => JSON.stringify(actual) !== JSON.stringify(words));

    expect(expected.queries.length).toBeGreaterThan(400);
    expect(wrong).toEqual([]);
  });

  it('returns each word once', () => {
    expect(searchWords('cat cats CAT')).toEqual(['cat']);
  });

  it('drops common words and punctuation', () => {
    expect(searchWords('the and of ?! 42')).toEqual([]);
  });
});
