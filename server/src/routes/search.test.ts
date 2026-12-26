import type { SearchResponse } from '@crust/shared';
import { afterEach, describe, expect, it } from 'vitest';
import { createSearchDatabase } from '../../test/searchDatabase.ts';
import { buildApp } from '../app.ts';

type Fixture = Parameters<typeof createSearchDatabase>[0];
let database: ReturnType<typeof createSearchDatabase> | undefined;

afterEach(() => database?.remove());

async function get(url: string, fixture?: Fixture) {
  database = createSearchDatabase(fixture);
  const app = buildApp({ databaseFile: database.file });
  const response = await app.inject(url);
  await app.close();
  return response;
}

const manyPages = (count: number) =>
  Array.from({ length: count }, (_, i) => ({ url: `https://example.com/${i + 1}`, words: { cat: 0.5 } }));

describe('GET /api/search', () => {
  it('returns named fields for the pages that contain the word', async () => {
    const response = await get('/api/search?search=cats', {
      pages: [
        { url: 'https://cats.example/', title: 'Cats', description: 'All about cats', words: { cat: 0.5 } },
        { url: 'https://dogs.example/', title: 'Dogs', words: { dog: 0.5 } },
      ],
    });

    expect(response.statusCode).toBe(200);
    expect(response.json<SearchResponse>()).toEqual({
      results: [{ title: 'Cats', url: 'https://cats.example/', description: 'All about cats' }],
      page: 1,
      pageCount: 1,
    });
  });

  it('orders by words matched, then TF-IDF score, then PageRank', async () => {
    const response = await get('/api/search?search=cats+dogs', {
      pages: [
        { url: 'https://low-rank.example/', words: { cat: 0.2 }, rank: 0.1 },
        { url: 'https://no-rank.example/', words: { cat: 0.2 } },
        { url: 'https://high-rank.example/', words: { cat: 0.2 }, rank: 0.9 },
        { url: 'https://high-score.example/', words: { cat: 0.9 }, rank: 0.1 },
        { url: 'https://both-words.example/', words: { cat: 0.01, dog: 0.01 }, rank: 0.1 },
      ],
    });

    expect(response.json<SearchResponse>().results.map(({ url }) => new URL(url).hostname)).toEqual([
      'both-words.example',
      'high-score.example',
      'high-rank.example',
      'low-rank.example',
      'no-rank.example',
    ]);
  });

  it('splits results into pages of 20 without repeating or losing any', async () => {
    database = createSearchDatabase({ pages: manyPages(45) });
    const app = buildApp({ databaseFile: database.file });
    const pages: SearchResponse[] = [];
    for (const page of [1, 2, 3]) {
      pages.push((await app.inject(`/api/search?search=cat&page=${page}`)).json());
    }
    await app.close();

    expect(pages.map(({ results }) => results.length)).toEqual([20, 20, 5]);
    expect(pages.map(({ page, pageCount }) => [page, pageCount])).toEqual([[1, 3], [2, 3], [3, 3]]);
    expect(new Set(pages.flatMap(({ results }) => results.map(({ url }) => url))).size).toBe(45);
  });

  it.each(['', 'the', '???', 'unknown'])('returns no results for %j', async (search) => {
    const response = await get(`/api/search?search=${encodeURIComponent(search)}`, { pages: manyPages(1) });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ results: [], page: 1, pageCount: 0 });
  });

  it('treats a missing search like an empty one', async () => {
    expect((await get('/api/search')).json()).toEqual({ results: [], page: 1, pageCount: 0 });
  });

  it.each(['0', '-1', '1.5', 'abc', '', '99999999999999999999'])('rejects page=%s', async (page) => {
    const response = await get(`/api/search?search=cat&page=${page}`, { pages: manyPages(1) });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({ error: expect.stringContaining('page') });
  });

  it('rejects a search that is repeated or far too long', async () => {
    expect((await get('/api/search?search=a&search=b')).statusCode).toBe(400);
    expect((await get(`/api/search?search=${'a'.repeat(2001)}`)).statusCode).toBe(400);
  });

  it('treats SQL in the query as plain text', async () => {
    const response = await get(`/api/search?search=${encodeURIComponent("x' OR 1=1 --")}`, { pages: manyPages(1) });

    expect(response.json()).toEqual({ results: [], page: 1, pageCount: 0 });
  });
});
