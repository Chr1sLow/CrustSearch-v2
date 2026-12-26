import type { SearchResult } from '@crust/shared';
import { readableAddress } from '../../../lib/readableAddress.ts';
import styles from './SearchResultItem.module.scss';

export interface SearchResultItemProps {
  result: SearchResult;
}

export function SearchResultItem({ result }: SearchResultItemProps) {
  return (
    <article className={styles.result}>
      <h2 dir="auto" className={styles.title}>
        <a href={result.url} className={styles.link}>
          {result.title.trim() || result.url}
        </a>
      </h2>
      <p title={result.url} className={styles.address}>
        <bdi>{readableAddress(result.url)}</bdi>
      </p>
      <p dir="auto" className={styles.description}>{result.description}</p>
    </article>
  );
}
