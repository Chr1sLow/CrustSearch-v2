/** The address of a results page. Page 1 is left out, so each page has a single address. */
export function resultsUrl(view: '/search' | '/images', search: string, page = 1): string {
  const params = new URLSearchParams({ search });
  if (page > 1) params.set('page', String(page));
  return `${view}?${params}`;
}
