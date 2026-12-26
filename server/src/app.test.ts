import Database from 'better-sqlite3';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createSearchDatabase } from '../test/searchDatabase.ts';
import { buildApp } from './app.ts';

let database: ReturnType<typeof createSearchDatabase>;

beforeEach(() => {
  database = createSearchDatabase({ pages: [{ url: 'https://example.com/', words: { cat: 1 } }] });
});
afterEach(() => database.remove());

async function get(url: string, databaseFile = database.file) {
  const app = buildApp({ databaseFile });
  const response = await app.inject(url);
  await app.close();
  return response;
}

describe('the API', () => {
  it('reports that it is up, even before the first crawl', async () => {
    const response = await get('/api/health', path.join(database.folder, 'missing.db'));

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ ok: true });
  });

  it.each(['/api/search?search=cat', '/api/images?search=cat', '/api/lucky'])(
    'answers %s with 503 and what to do when search.db does not exist, without creating it',
    async (url) => {
      const missing = path.join(database.folder, 'missing.db');
      const response = await get(url, missing);

      expect(response.statusCode).toBe(503);
      expect(response.json()).toEqual({ error: expect.stringContaining('python main.py') });
      expect(existsSync(missing)).toBe(false);
    },
  );

  it('answers 503 when search.db exists but has no tables yet', async () => {
    const empty = path.join(database.folder, 'empty.db');
    new Database(empty).exec('VACUUM').close();

    expect((await get('/api/search?search=cat', empty)).statusCode).toBe(503);
  });

  it('does not reveal details of an unexpected error', async () => {
    new Database(database.file).exec('ALTER TABLE URLs RENAME COLUMN title TO secret_name').close();
    const response = await get('/api/search?search=cat');

    expect(response.statusCode).toBe(500);
    expect(response.json()).toEqual({ error: 'Something went wrong.' });
  });

  it('answers an unknown address with 404 as JSON', async () => {
    const response = await get('/api/nope');

    expect(response.statusCode).toBe(404);
    expect(response.json()).toEqual({ error: 'Not found.' });
  });
});
