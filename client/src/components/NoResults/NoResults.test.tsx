import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { NoResults } from './NoResults.tsx';

describe('NoResults', () => {
  it('names the search that found nothing and gives three tips', () => {
    render(<NoResults search="zzzz" />);

    expect(screen.getByRole('heading', { name: 'No results for “zzzz”' })).toBeVisible();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });

  it('asks for a search when there is none', () => {
    render(<NoResults search="" />);

    expect(screen.getByRole('heading', { name: 'Type something to search for' })).toBeVisible();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });
});
