import { useSearchParams } from 'react-router';

/** What the current results address asks for: `?search=cats&page=2`. */
export function useResultsParams(): { search: string; page: number } {
  const [params] = useSearchParams();
  const page = Number(params.get('page'));

  return { search: params.get('search') ?? '', page: Number.isSafeInteger(page) && page > 0 ? page : 1 };
}
