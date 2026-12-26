import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Spinner } from './Spinner.tsx';

describe('Spinner', () => {
  it('announces what is loading', () => {
    render(<Spinner label="Loading results" />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading results');
  });
});
