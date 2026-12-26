import { useEffect, useRef } from 'react';
import styles from './LoadMoreTrigger.module.scss';

export interface LoadMoreTriggerProps {
  onVisible: () => void;
}

/**
 * An invisible marker for the end of a list. It calls `onVisible` when it is close to being on
 * screen. Take it away while loading: when it comes back it checks again, so a tall screen keeps
 * loading until it is full.
 */
export function LoadMoreTrigger({ onVisible }: LoadMoreTriggerProps) {
  const marker = useRef<HTMLDivElement>(null);
  const latestOnVisible = useRef(onVisible);

  useEffect(() => {
    latestOnVisible.current = onVisible;
  }, [onVisible]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) latestOnVisible.current();
      },
      { rootMargin: '200px' },
    );
    observer.observe(marker.current!);
    return () => observer.disconnect();
  }, []);

  return <div ref={marker} aria-hidden="true" className={styles.marker} />;
}
