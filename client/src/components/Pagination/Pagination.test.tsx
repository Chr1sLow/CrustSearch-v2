import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Pagination } from './Pagination.tsx';

const labels = () => screen.getAllByRole('button').map((button) => button.textContent);

describe('Pagination', () => {
  it.each([
    { page: 1, pageCount: 1, pages: ['1'] },
    { page: 1, pageCount: 2, pages: ['1', '2'] },
    { page: 2, pageCount: 2, pages: ['1', '2'] },
    { page: 1, pageCount: 9, pages: ['1', '2', '3'] },
    { page: 5, pageCount: 9, pages: ['4', '5', '6'] },
    { page: 9, pageCount: 9, pages: ['7', '8', '9'] },
  ])('shows pages $pages on page $page of $pageCount', ({ page, pageCount, pages }) => {
    render(<Pagination page={page} pageCount={pageCount} onChange={() => {}} />);

    expect(labels()).toEqual(['<<', ...pages, '>>']);
    expect(screen.getByRole('button', { current: 'page' })).toHaveTextContent(String(page));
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

  it('goes to the last page, and turns off the arrows that lead nowhere', async () => {
    const onChange = vi.fn();
    render(<Pagination page={1} pageCount={9} onChange={onChange} />);

    expect(screen.getByRole('button', { name: 'First page' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Last page' }));

    expect(onChange).toHaveBeenCalledExactlyOnceWith(9);
  });

  it('turns off the last arrow on the last page', () => {
    render(<Pagination page={9} pageCount={9} onChange={() => {}} />);

    expect(screen.getByRole('button', { name: 'Last page' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'First page' })).toBeEnabled();
  });
});
