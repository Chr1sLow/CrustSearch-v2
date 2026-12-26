import { stem } from './porterStemmer.ts';
import stopwords from './stopwords.json' with { type: 'json' };
import { tokenize } from './tokenizer.ts';

const STOPWORDS = new Set(stopwords);

/**
 * The distinct words to look up in the index for a query.
 *
 * This must do the same steps as `index()` in indexing/indexer.py: lowercase, tokenize, drop
 * tokens that are not all letters, drop stopwords, stem. If they differ, queries stop matching.
 */
export function searchWords(query: string): string[] {
  const words = tokenize(query.toLowerCase())
    .filter((token) => /^\p{L}+$/u.test(token) && !STOPWORDS.has(token))
    .map(stem);
  return [...new Set(words)];
}
