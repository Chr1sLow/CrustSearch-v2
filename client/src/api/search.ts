import type { ImagesResponse, SearchResponse } from '@crust/shared';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { fetchJson } from './fetchJson.ts';

const searchParams = (search: string, page: number) => new URLSearchParams({ search, page: String(page) });

export function useSearchResults(search: string, page: number) {
  return useQuery({
    queryKey: ['search', search, page],
    queryFn: ({ signal }) => fetchJson<SearchResponse>('/api/search', searchParams(search, page), signal),
    // Keep the current page on screen while another page of the same search loads.
    placeholderData: (previous, previousQuery) => (previousQuery?.queryKey[1] === search ? previous : undefined),
  });
}

export function useImageResults(search: string) {
  return useInfiniteQuery({
    queryKey: ['images', search],
    queryFn: ({ pageParam, signal }) =>
      fetchJson<ImagesResponse>('/api/images', searchParams(search, pageParam), signal),
    initialPageParam: 1,
    getNextPageParam: ({ page, hasMore }) => (hasMore ? page + 1 : undefined),
  });
}
