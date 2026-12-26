import type { ImagesResponse } from '@crust/shared';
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

const manyImages = (count: number) =>
  Array.from({ length: count }, (_, i) => ({ image: `https://example.com/${i + 1}.png`, context: 'a cat' }));

describe('GET /api/images', () => {
  it('returns named fields for images whose nearby text contains the search', async () => {
    const response = await get('/api/images?search=big+cat', {
      images: [
        { image: 'https://example.com/a.png', alt: 'A cat', context: 'One BIG CAT here', sourceUrl: 'https://example.com/cats' },
        { image: 'https://example.com/b.png', context: 'A dog' },
        { image: 'https://example.com/c.png', context: null },
      ],
    });

    expect(response.statusCode).toBe(200);
    expect(response.json<ImagesResponse>()).toEqual({
      images: [{ image: 'https://example.com/a.png', alt: 'A cat', sourceUrl: 'https://example.com/cats' }],
      page: 1,
      hasMore: false,
    });
  });

  it('keeps to the search on later pages and says when there are no more', async () => {
    const images = [...manyImages(25), { image: 'https://example.com/dog.png', context: 'a dog' }];
    const first = (await get('/api/images?search=cat', { images })).json<ImagesResponse>();
    const second = (await get('/api/images?search=cat&page=2', { images })).json<ImagesResponse>();

    expect([first.images.length, first.hasMore]).toEqual([20, true]);
    expect([second.images.length, second.hasMore]).toEqual([5, false]);
    expect(second.images.map(({ image }) => image)).not.toContain('https://example.com/dog.png');
  });

  it('has no further page when the last one is exactly full', async () => {
    expect((await get('/api/images?search=cat', { images: manyImages(20) })).json()).toMatchObject({ hasMore: false });
  });

  it('leaves out images whose address is not http or https', async () => {
    const response = await get('/api/images?search=cat', {
      images: [
        { image: 'javascript:alert(1)//x.png', context: 'a cat' },
        { image: 'data:image/png,x.png', context: 'a cat' },
        { image: 'http://example.com/ok.png', context: 'a cat' },
      ],
    });

    expect(response.json<ImagesResponse>().images.map(({ image }) => image)).toEqual(['http://example.com/ok.png']);
  });

  it('rejects a page that is not a positive whole number', async () => {
    const response = await get('/api/images?search=cat&page=0');

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({ error: expect.stringContaining('page') });
  });
});
