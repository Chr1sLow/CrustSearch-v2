import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { ResultsLayout } from './ResultsLayout.tsx';

describe('ResultsLayout', () => {
  it('puts the logo, the search box and the tabs above its content', () => {
    render(<ResultsLayout search="cats">The results</ResultsLayout>, { wrapper: MemoryRouter });
    const header = within(screen.getByRole('banner'));

    expect(header.getByRole('link', { name: 'Crust Search' })).toBeVisible();
    expect(header.getByRole('textbox', { name: 'Search' })).toHaveValue('cats');
    expect(header.getByRole('navigation', { name: 'Result types' })).toBeVisible();
    expect(screen.getByRole('main')).toHaveTextContent('The results');
  });
});
