import { Icon, type IconProps } from '../Icon/Icon.tsx';
import styles from './Pagination.module.scss';

export interface PaginationProps {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
}

/** How many page numbers are shown at once. Odd, so that the current page can be in the middle. */
const VISIBLE_PAGES = 9;

/** The pages around the current one. Near either end the row stays full instead of getting shorter. */
function nearbyPages(page: number, pageCount: number): number[] {
  const count = Math.min(VISIBLE_PAGES, pageCount);
  const centered = page - Math.floor(VISIBLE_PAGES / 2);
  const first = Math.max(1, Math.min(centered, pageCount - count + 1));
  return Array.from({ length: count }, (_, i) => first + i);
}

/** Page numbers with arrows for one page and for all the way. Shows nothing when there is only one page. */
export function Pagination({ page, pageCount, onChange }: PaginationProps) {
  if (pageCount <= 1) return null;

  const arrow = (label: string, icon: IconProps['name'], target: number, disabled: boolean) => (
    <button type="button" className={styles.arrow} aria-label={label} disabled={disabled} onClick={() => onChange(target)}>
      <Icon name={icon} />
    </button>
  );

  return (
    <nav aria-label="Pages" className={styles.pagination}>
      {arrow('First page', 'first', 1, page <= 1)}
      {arrow('Previous page', 'previous', page - 1, page <= 1)}
      <div className={styles.numbers}>
        {nearbyPages(page, pageCount).map((number) => (
          <button
            key={number}
            type="button"
            className={styles.number}
            aria-label={`Page ${number}`}
            aria-current={number === page ? 'page' : undefined}
            onClick={() => onChange(number)}
          >
            {number}
          </button>
        ))}
      </div>
      {arrow('Next page', 'next', page + 1, page >= pageCount)}
      {arrow('Last page', 'last', pageCount, page >= pageCount)}
    </nav>
  );
}
