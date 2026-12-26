import type { SearchResult } from '@crust/shared';
import { SearchResultItem } from '../SearchResultItem/SearchResultItem.tsx';
import styles from './SearchResultList.module.scss';

export interface SearchResultListProps {
  results: SearchResult[];
}

export function SearchResultList({ results }: SearchResultListProps) {
  return (
    <div className={styles.list}>
      {results.map((result) => (
        <SearchResultItem key={result.url} result={result} />
      ))}
    </div>
  );
}
