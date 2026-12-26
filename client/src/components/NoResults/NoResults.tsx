import styles from './NoResults.module.scss';

export interface NoResultsProps {
  /** The search that found nothing. */
  search: string;
}

export function NoResults({ search }: NoResultsProps) {
  if (!search.trim()) return <h2 className={styles.title}>Type something to search for</h2>;

  return (
    <div className={styles.noResults}>
      <h2 className={styles.title}>No results for “{search}”</h2>
      <ul className={styles.tips}>
        <li>Check the spelling</li>
        <li>Try another word for the same thing</li>
        <li>The page may not be in the index yet</li>
      </ul>
    </div>
  );
}
