import type { ImageResult, ImagesResponse, SearchResponse, SearchResult } from '@crust/shared';
import { vi } from 'vitest';

type Handler = (params: URLSearchParams) => unknown;

export class FakeApiError {
  constructor(
    readonly status: number,
    readonly body: unknown,
  ) {}
}

/** Replaces `fetch`. Returns the list of requests made, as "GET /api/search?search=cats&page=1". */
export function fakeApi(handlers: Record<string, Handler>) {
  const requests: string[] = [];

  vi.stubGlobal('fetch', async (input: string, init?: RequestInit) => {
    requests.push(`${init?.method ?? 'GET'} ${input}`);
    const { pathname, searchParams } = new URL(input, 'http://localhost');
    const handler = handlers[pathname];
    if (!handler) throw new TypeError(`No fake for ${pathname}`);

    const body = await handler(searchParams);
    if (body instanceof FakeApiError) {
      const text = typeof body.body === 'string' ? body.body : JSON.stringify(body.body);
      return new Response(text, { status: body.status });
    }
    return Response.json(body);
  });

  return requests;
}

export function searchResults(count: number, prefix = 'Result'): SearchResult[] {
  return Array.from({ length: count }, (_, i) => ({
    title: `${prefix} ${i + 1}`,
    url: `https://example.com/${encodeURIComponent(prefix)}/${i + 1}`,
    description: `Description ${i + 1}`,
  }));
}

/** A search with `pageCount` pages of two results each. */
export function pagedSearch(pageCount: number): Handler {
  return (params): SearchResponse => {
    const page = Number(params.get('page'));
    const results = page <= pageCount ? searchResults(2, `${params.get('search')} p${page}`) : [];
    return { results, page, pageCount };
  };
}

export function imageResults(count: number, prefix = 'image'): ImageResult[] {
  return Array.from({ length: count }, (_, i) => ({
    image: `https://example.com/${prefix}-${i + 1}.png`,
    alt: `${prefix} ${i + 1}`,
    sourceUrl: `https://example.com/${prefix}/${i + 1}`,
  }));
}

/** An image search with `pageCount` pages of two images each. */
export function pagedImages(pageCount: number): Handler {
  return (params): ImagesResponse => {
    const page = Number(params.get('page'));
    return { images: imageResults(2, `${params.get('search')}-p${page}`), page, hasMore: page < pageCount };
  };
}
