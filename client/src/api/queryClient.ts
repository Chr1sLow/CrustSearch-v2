import { QueryClient } from '@tanstack/react-query';

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // The index only changes when the crawler runs, so results can be reused for a while.
        staleTime: 5 * 60 * 1000,
        refetchOnWindowFocus: false,
        // Errors show a "Try again" button instead.
        retry: false,
      },
    },
  });
}
