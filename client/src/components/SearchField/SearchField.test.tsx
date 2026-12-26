import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SearchField } from './SearchField.tsx';

describe('SearchField', () => {
  it('is a labelled text box that passes native attributes through', () => {
    render(<SearchField label="Search" name="search" defaultValue="cats" />);
    const field = screen.getByRole('textbox', { name: 'Search' });

    expect(field).toHaveValue('cats');
    expect(field).toHaveAttribute('name', 'search');
    expect(field).toHaveAttribute('placeholder', 'Search');
  });
});
