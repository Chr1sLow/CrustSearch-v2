import type { SearchResponse } from '@crust/shared';
import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FakeApiError, fakeApi, pagedSearch } from '../../test/fakeApi.ts';
import { renderApp } from '../../test/renderApp.tsx';

const oneResult = (result: Partial<SearchResponse['results'][number]>): SearchResponse => ({
  results: [{ title: 'Cats', url: 'https://cats.example/', description: 'About cats', ...result }],
  page: 1,
  pageCount: 1,
});

describe('web results page', () => {
  it('shows each result as a link with its description, and keeps the search in the box', async () => {
    fakeApi({ '/api/search': () => oneResult({}) });
    renderApp('/search?search=cats');

    expect(screen.getByRole('status')).toHaveTextContent('Loading results');
    const link = await screen.findByRole('link', { name: 'Cats' });
    expect(link).toHaveAttribute('href', 'https://cats.example/');
    expect(screen.getByText('About cats')).toBeVisible();
    expect(screen.getByRole('textbox', { name: 'Search' })).toHaveValue('cats');
    expect(screen.getByRole('link', { name: 'All' })).toHaveAttribute('aria-current', 'page');
    expect(document.title).toBe('cats – Crust Search');
  });

  it('shows HTML from crawled pages as text', async () => {
    const attack = '<img src=x onerror=alert(1)>';
    fakeApi({ '/api/search': () => oneResult({ title: attack, description: attack }) });
    const { container } = renderApp('/search?search=cats');

    expect(await screen.findByRole('link', { name: attack })).toBeVisible();
    expect(container.querySelector('img')).toBeNull();
  });

  it('uses the address as the link text of a page without a title', async () => {
    fakeApi({ '/api/search': () => oneResult({ title: ' \n' }) });
    renderApp('/search?search=cats');

    expect(await screen.findByRole('link', { name: 'https://cats.example/' })).toBeVisible();
  });

  it('changes page through the URL, so Back returns to the previous page', async () => {
    const requests = fakeApi({ '/api/search': pagedSearch(4) });
    const { user, router, currentUrl } = renderApp('/search?search=cats');
    await screen.findByRole('link', { name: 'cats p1 1' });
    vi.mocked(window.scrollTo).mockClear();

    await user.click(screen.getByRole('button', { name: 'Page 3' }));

    expect(await screen.findByRole('link', { name: 'cats p3 1' })).toBeVisible();
    expect(screen.queryByRole('link', { name: 'cats p1 1' })).not.toBeInTheDocument();
    expect(currentUrl()).toBe('/search?search=cats&page=3');
    expect(requests.at(-1)).toBe('GET /api/search?search=cats&page=3');
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
    expect(screen.getByRole('main')).toHaveFocus();

    await router.navigate(-1);
    expect(await screen.findByRole('link', { name: 'cats p1 1' })).toBeVisible();
  });

  it('opens on the page in the URL', async () => {
    fakeApi({ '/api/search': pagedSearch(4) });
    renderApp('/search?search=cats&page=2');

    expect(await screen.findByRole('link', { name: 'cats p2 1' })).toBeVisible();
    expect(screen.getByRole('button', { current: 'page' })).toHaveTextContent('2');
  });

  it('starts a new search on page 1', async () => {
    fakeApi({ '/api/search': pagedSearch(4) });
    const { user, currentUrl } = renderApp('/search?search=cats&page=3');
    await screen.findByRole('link', { name: 'cats p3 1' });

    const field = screen.getByRole('textbox', { name: 'Search' });
    await user.clear(field);
    await user.type(field, 'dogs{Enter}');

    expect(await screen.findByRole('link', { name: 'dogs p1 1' })).toBeVisible();
    expect(currentUrl()).toBe('/search?search=dogs');
  });

  it('updates the search box when Back returns to an earlier search', async () => {
    fakeApi({ '/api/search': pagedSearch(1) });
    const { router } = renderApp('/search?search=cats');
    await screen.findByRole('link', { name: 'cats p1 1' });
    await router.navigate('/search?search=dogs');
    await screen.findByRole('link', { name: 'dogs p1 1' });

    await router.navigate(-1);

    await screen.findByRole('link', { name: 'cats p1 1' });
    expect(screen.getByRole('textbox', { name: 'Search' })).toHaveValue('cats');
  });

  it.each(['abc', '0', '-2', '1.5'])('treats page=%s in the URL as page 1', async (page) => {
    const requests = fakeApi({ '/api/search': pagedSearch(2) });
    renderApp(`/search?search=cats&page=${page}`);

    await screen.findByRole('link', { name: 'cats p1 1' });
    expect(requests).toEqual(['GET /api/search?search=cats&page=1']);
  });

  it('goes to the last page when the URL asks for one after it', async () => {
    fakeApi({ '/api/search': pagedSearch(3) });
    const { currentUrl } = renderApp('/search?search=cats&page=99');

    expect(await screen.findByRole('link', { name: 'cats p3 1' })).toBeVisible();
    expect(currentUrl()).toBe('/search?search=cats&page=3');
  });

  it('gives tips and no page buttons when nothing matches', async () => {
    fakeApi({ '/api/search': pagedSearch(0) });
    renderApp('/search?search=zzzz');

    expect(await screen.findByRole('heading', { name: 'No results for “zzzz”' })).toBeVisible();
    expect(screen.getByText('Check the spelling')).toBeVisible();
    expect(screen.queryByRole('navigation', { name: 'Pages' })).not.toBeInTheDocument();
  });

  it("shows the API's message when it fails, and can try again", async () => {
    let ready = false;
    fakeApi({
      '/api/search': (params) =>
        ready ? pagedSearch(1)(params) : new FakeApiError(503, { error: 'The search index has not been built yet.' }),
    });
    const { user } = renderApp('/search?search=cats');

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('The search index has not been built yet.');
    ready = true;
    await user.click(within(alert).getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('link', { name: 'cats p1 1' })).toBeVisible();
  });

  it('says so when the API cannot be reached', async () => {
    fakeApi({ '/api/search': () => new FakeApiError(502, 'Bad gateway') });
    renderApp('/search?search=cats');

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Could not reach the search server.'));
  });
});
