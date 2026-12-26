import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button, ButtonLink } from './Button.tsx';

describe('Button', () => {
  it('is a plain button that reports clicks and does not submit forms', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Try again</Button>);
    const button = screen.getByRole('button', { name: 'Try again' });

    await userEvent.click(button);

    expect(onClick).toHaveBeenCalledOnce();
    expect(button).toHaveAttribute('type', 'button');
  });

  it('passes native attributes through', () => {
    render(<Button disabled>Save</Button>);

    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
  });
});

describe('ButtonLink', () => {
  it('is a link to its address', () => {
    render(<ButtonLink href="/api/lucky">Lucky</ButtonLink>);

    expect(screen.getByRole('link', { name: 'Lucky' })).toHaveAttribute('href', '/api/lucky');
  });
});
