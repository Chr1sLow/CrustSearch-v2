import type { ImagesResponse } from '@crust/shared';
import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { FakeApiError, fakeApi, pagedImages } from '../../test/fakeApi.ts';
import { fakeIntersectionObserver } from '../../test/fakeIntersectionObserver.ts';
import { renderApp } from '../../test/renderApp.tsx';

let scrollToEnd: () => Promise<void>;

beforeEach(() => {
  ({ scrollToEnd } = fakeIntersectionObserver());
});

const oneImage = (image: Partial<ImagesResponse['images'][number]>): ImagesResponse => ({
  images: [{ image: 'https://example.com/a.png', alt: 'A cat', sourceUrl: 'https://example.com/', ...image }],
  page: 1,
  hasMore: false,
});

describe('image results page', () => {
  it('links each image to its file, and its caption to the page it is from', async () => {
    fakeApi({ '/api/images': () => oneImage({}) });
    renderApp('/images?search=cats');

    expect(await screen.findByRole('img', { name: 'A cat' })).toHaveAttribute('src', 'https://example.com/a.png');
    expect(screen.getByRole('link', { name: 'A cat' })).toHaveAttribute('href', 'https://example.com/a.png');
    expect(screen.getByRole('link', { name: 'https://example.com/' })).toHaveAttribute('href', 'https://example.com/');
    expect(screen.getByRole('link', { name: 'Images' })).toHaveAttribute('aria-current', 'page');
  });

  it('shortens captions longer than 35 characters', async () => {
    const sourceUrl = 'https://example.com/a/very/long/path/to/a/page';
    fakeApi({ '/api/images': () => oneImage({ sourceUrl }) });
    renderApp('/images?search=cats');

    const caption = await screen.findByRole('link', { name: 'https://example.com/a/very/long/pat...' });
    expect(caption).toHaveAttribute('href', sourceUrl);
  });

  it('names the link of an image without alternative text', async () => {
    fakeApi({ '/api/images': () => oneImage({ alt: '' }) });
    renderApp('/images?search=cats');

    expect(await screen.findByRole('link', { name: 'Image from https://example.com/' })).toBeVisible();
  });

  it('loads more of the same search while scrolling, until there are no more', async () => {
    const requests = fakeApi({ '/api/images': pagedImages(2) });
    renderApp('/images?search=big+cats');
    await screen.findByRole('img', { name: 'big cats-p1 1' });

    await scrollToEnd();
    expect(await screen.findByRole('img', { name: 'big cats-p2 1' })).toBeVisible();
    expect(screen.getByRole('img', { name: 'big cats-p1 1' })).toBeVisible();
    await scrollToEnd();

    // The old page left out the search term from page 2 on.
    expect(requests).toEqual([
      'GET /api/images?search=big+cats&page=1',
      'GET /api/images?search=big+cats&page=2',
    ]);
  });

  it('keeps the images when loading more fails, and tries again only when asked', async () => {
    let failing = true;
    const requests = fakeApi({
      '/api/images': (params) =>
        failing && params.get('page') === '2' ? new FakeApiError(500, { error: 'It broke.' }) : pagedImages(2)(params),
    });
    const { user } = renderApp('/images?search=cats');
    await screen.findByRole('img', { name: 'cats-p1 1' });

    await scrollToEnd();
    expect(await screen.findByRole('alert')).toHaveTextContent('It broke.');
    expect(screen.getByRole('img', { name: 'cats-p1 1' })).toBeVisible();
    await scrollToEnd();
    expect(requests).toHaveLength(2);

    failing = false;
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('img', { name: 'cats-p2 1' })).toBeVisible();
  });

  it('gives tips when nothing matches', async () => {
    fakeApi({ '/api/images': () => ({ images: [], page: 1, hasMore: false }) });
    renderApp('/images?search=zzzz');

    expect(await screen.findByRole('heading', { name: 'Your search did not match any documents' })).toBeVisible();
  });
});
