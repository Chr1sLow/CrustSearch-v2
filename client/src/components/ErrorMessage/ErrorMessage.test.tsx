import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ErrorMessage } from './ErrorMessage.tsx';

describe('ErrorMessage', () => {
  it('announces the message and offers to try again', async () => {
    const onRetry = vi.fn();
    render(<ErrorMessage message="It broke." onRetry={onRetry} />);

    expect(screen.getByRole('alert')).toHaveTextContent('It broke.');
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});
