import { NavLink } from 'react-router';
import { resultsUrl } from '../../lib/resultsUrl.ts';
import styles from './ResultTabs.module.scss';

export interface ResultTabsProps {
  search: string;
}

/** Switches between web and image results. NavLink sets aria-current on the one that is open. */
export function ResultTabs({ search }: ResultTabsProps) {
  return (
    <nav aria-label="Result types" className={styles.tabs}>
      <NavLink to={resultsUrl('/search', search)} viewTransition className={styles.tab}>
        All
        <span className={styles.line} />
      </NavLink>
      <NavLink to={resultsUrl('/images', search)} viewTransition className={styles.tab}>
        Images
        <span className={styles.line} />
      </NavLink>
    </nav>
  );
}
