import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { ResultTabs } from './ResultTabs.tsx';

describe('ResultTabs', () => {
  it('links to the same search in both views and marks the current one', () => {
    render(
      <MemoryRouter initialEntries={['/images?search=cats+%26+dogs']}>
        <ResultTabs search="cats & dogs" />
      </MemoryRouter>,
    );
    const all = screen.getByRole('link', { name: 'All' });
    const images = screen.getByRole('link', { name: 'Images' });

    expect(all).toHaveAttribute('href', '/search?search=cats+%26+dogs');
    expect(images).toHaveAttribute('href', '/images?search=cats+%26+dogs');
    expect(images).toHaveAttribute('aria-current', 'page');
    expect(all).not.toHaveAttribute('aria-current');
  });
});
