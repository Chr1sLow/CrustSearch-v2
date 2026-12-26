import { act } from '@testing-library/react';
import { vi } from 'vitest';

/** jsdom has no layout, so tests decide when an observed element scrolls into view. */
export function fakeIntersectionObserver() {
  const observers = new Set<() => void>();

  vi.stubGlobal(
    'IntersectionObserver',
    class {
      private readonly notify: () => void;

      constructor(callback: IntersectionObserverCallback) {
        this.notify = () =>
          callback([{ isIntersecting: true } as IntersectionObserverEntry], this as unknown as IntersectionObserver);
      }
      observe() {
        observers.add(this.notify);
      }
      disconnect() {
        observers.delete(this.notify);
      }
    },
  );

  return { scrollToEnd: () => act(async () => observers.forEach((notify) => notify())) };
}
