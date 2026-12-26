import styles from './Pagination.module.scss';

export interface PaginationProps {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
}

/** Up to three pages around the current one. */
function nearbyPages(page: number, pageCount: number): number[] {
  const first = Math.max(1, Math.min(page - 1, pageCount - 2));
  const last = Math.min(first + 2, pageCount);
  return Array.from({ length: last - first + 1 }, (_, i) => first + i);
}

export function Pagination({ page, pageCount, onChange }: PaginationProps) {
  return (
    <nav aria-label="Pages" className={styles.pagination}>
      <button type="button" className={styles.page} aria-label="First page" disabled={page === 1} onClick={() => onChange(1)}>
        &lt;&lt;
      </button>
      {nearbyPages(page, pageCount).map((number) => (
        <button
          key={number}
          type="button"
          className={styles.page}
          aria-label={`Page ${number}`}
          aria-current={number === page ? 'page' : undefined}
          onClick={() => onChange(number)}
        >
          {number}
        </button>
      ))}
      <button
        type="button"
        className={styles.page}
        aria-label="Last page"
        disabled={page === pageCount}
        onClick={() => onChange(pageCount)}
      >
        &gt;&gt;
      </button>
    </nav>
  );
}
