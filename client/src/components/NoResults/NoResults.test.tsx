import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { NoResults } from './NoResults.tsx';

describe('NoResults', () => {
  it('says that nothing matched and gives three tips', () => {
    render(<NoResults />);

    expect(screen.getByRole('heading', { name: 'Your search did not match any documents' })).toBeVisible();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });
});
