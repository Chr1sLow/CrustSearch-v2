import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router';
import { describe, expect, it } from 'vitest';
import { SearchForm } from './SearchForm.tsx';

const Address = () => {
  const { pathname, search } = useLocation();
  return <output>{pathname + search}</output>;
};

describe('SearchForm', () => {
  it('starts with the current search and opens web results for the new one', async () => {
    render(
      <MemoryRouter initialEntries={['/images?search=cats']}>
        <SearchForm search="cats" />
        <Address />
      </MemoryRouter>,
    );
    const field = screen.getByRole('textbox', { name: 'Search' });
    expect(field).toHaveValue('cats');

    await userEvent.type(field, ' & 100% dogs{Enter}');

    expect(screen.getByRole('status')).toHaveTextContent('/search?search=cats+%26+100%25+dogs');
  });
});
