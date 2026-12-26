import { afterEach, describe, expect, it } from 'vitest';
import { createSearchDatabase } from '../../test/searchDatabase.ts';
import { buildApp } from '../app.ts';

let database: ReturnType<typeof createSearchDatabase> | undefined;

afterEach(() => database?.remove());

async function lucky(fixture?: Parameters<typeof createSearchDatabase>[0]) {
  database = createSearchDatabase(fixture);
  const app = buildApp({ databaseFile: database.file });
  const response = await app.inject('/api/lucky');
  await app.close();
  return response;
}

describe('GET /api/lucky', () => {
  it('redirects to a crawled page, never to one that is only queued', async () => {
    const queued = Array.from({ length: 30 }, (_, i) => ({ url: `https://queued.example/${i}`, crawled: false }));
    const response = await lucky({ pages: [...queued, { url: 'https://crawled.example/' }] });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe('https://crawled.example/');
    expect(response.headers['cache-control']).toBe('no-store');
  });

  it('goes back to the home page when nothing has been crawled', async () => {
    const response = await lucky();

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe('/');
  });
});
