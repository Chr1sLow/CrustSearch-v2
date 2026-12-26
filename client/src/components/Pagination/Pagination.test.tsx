import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Pagination } from './Pagination.tsx';

const labels = () => screen.getAllByRole('button').map((button) => button.getAttribute('aria-label'));

describe('Pagination', () => {
  it.each([
    { page: 1, pageCount: 2, from: 1, to: 2 },
    { page: 9, pageCount: 9, from: 1, to: 9 },
    { page: 1, pageCount: 30, from: 1, to: 9 },
    { page: 5, pageCount: 30, from: 1, to: 9 },
    { page: 6, pageCount: 30, from: 2, to: 10 },
    { page: 26, pageCount: 30, from: 22, to: 30 },
    { page: 30, pageCount: 30, from: 22, to: 30 },
  ])('shows pages $from to $to on page $page of $pageCount', ({ page, pageCount, from, to }) => {
    render(<Pagination page={page} pageCount={pageCount} onChange={() => {}} />);

    const pages = Array.from({ length: to - from + 1 }, (_, i) => `Page ${from + i}`);
    expect(labels()).toEqual(['First page', 'Previous page', ...pages, 'Next page', 'Last page']);
    expect(screen.getByRole('button', { current: 'page' })).toHaveTextContent(String(page));
  });

  it('shows nothing when there is only one page', () => {
    const { container } = render(<Pagination page={1} pageCount={1} onChange={() => {}} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('goes one page or all the way with the arrows', async () => {
    const onChange = vi.fn();
    render(<Pagination page={12} pageCount={30} onChange={onChange} />);

    for (const name of ['First page', 'Previous page', 'Next page', 'Last page']) {
      await userEvent.click(screen.getByRole('button', { name }));
    }

    expect(onChange.mock.calls).toEqual([[1], [11], [13], [30]]);
  });

  it('goes to exactly the page on each button', async () => {
    const onChange = vi.fn();
    render(<Pagination page={9} pageCount={9} onChange={onChange} />);

    // The old pagination went to page 8 from the button labelled 7.
    await userEvent.click(screen.getByRole('button', { name: 'Page 7' }));
    await userEvent.click(screen.getByRole('button', { name: 'Page 8' }));
    await userEvent.click(screen.getByRole('button', { name: 'First page' }));

    expect(onChange.mock.calls).toEqual([[7], [8], [1]]);
  });

  it.each([
    { page: 1, off: ['First page', 'Previous page'], on: ['Next page', 'Last page'] },
    { page: 9, off: ['Next page', 'Last page'], on: ['First page', 'Previous page'] },
  ])('turns off the arrows that lead nowhere on page $page of 9', ({ page, off, on }) => {
    render(<Pagination page={page} pageCount={9} onChange={() => {}} />);

    for (const name of off) expect(screen.getByRole('button', { name })).toBeDisabled();
    for (const name of on) expect(screen.getByRole('button', { name })).toBeEnabled();
  });
});
