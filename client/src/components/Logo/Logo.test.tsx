import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { Logo } from './Logo.tsx';

describe('Logo', () => {
  it('is the main heading and links to the home page', () => {
    render(<Logo size="small" />, { wrapper: MemoryRouter });

    expect(screen.getByRole('heading', { level: 1, name: 'Crust Search' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Crust Search' })).toHaveAttribute('href', '/');
  });
});
