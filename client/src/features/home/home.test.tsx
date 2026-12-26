import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fakeApi, pagedSearch } from '../../test/fakeApi.ts';
import { renderApp } from '../../test/renderApp.tsx';

describe('home page', () => {
  it('shows the name, an empty search box and the lucky button', () => {
    renderApp('/');

    expect(screen.getByRole('heading', { level: 1, name: 'Crust Search' })).toBeVisible();
    expect(screen.getByRole('textbox', { name: 'Search' })).toHaveValue('');
    expect(screen.getByRole('textbox', { name: 'Search' })).toHaveFocus();
    expect(document.title).toBe('Crust Search');
    expect(screen.getByRole('link', { name: 'I’m feeling lucky' })).toHaveAttribute('href', '/api/lucky');
  });

  it('calls the API and shows results when a search is submitted', async () => {
    const requests = fakeApi({ '/api/search': pagedSearch(1) });
    const { user, currentUrl } = renderApp('/');

    await user.type(screen.getByRole('textbox', { name: 'Search' }), ' big cats {Enter}');

    expect(await screen.findByRole('link', { name: 'big cats p1 1' })).toBeVisible();
    expect(currentUrl()).toBe('/search?search=big+cats');
    expect(requests).toEqual(['GET /api/search?search=big+cats&page=1']);
  });

  it('stays on the page when the search box is empty', async () => {
    const requests = fakeApi({});
    const { user, currentUrl } = renderApp('/');

    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(currentUrl()).toBe('/');
    expect(screen.getByRole('textbox', { name: 'Search' })).toHaveFocus();
    expect(requests).toEqual([]);
  });

  it('shows a way back from an address that does not exist', async () => {
    renderApp('/nope');

    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Crust Search' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('textbox', { name: 'Search' })).toBeVisible();
    expect(document.title).toBe('Page not found – Crust Search');
  });
});
