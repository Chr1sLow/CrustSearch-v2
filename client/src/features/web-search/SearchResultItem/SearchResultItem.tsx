import type { SearchResult } from '@crust/shared';
import styles from './SearchResultItem.module.scss';

export interface SearchResultItemProps {
  result: SearchResult;
}

export function SearchResultItem({ result }: SearchResultItemProps) {
  return (
    <article className={styles.result}>
      <h2 className={styles.title}>
        <a href={result.url} className={styles.link}>
          {result.title.trim() || result.url}
        </a>
      </h2>
      <p className={styles.description}>{result.description}</p>
    </article>
  );
}
