import type { SubmitEvent } from 'react';
import { useNavigate } from 'react-router';
import { resultsUrl } from '../../lib/resultsUrl.ts';
import { SearchField } from '../SearchField/SearchField.tsx';
import styles from './SearchForm.module.scss';

export interface SearchFormProps {
  /** The search that is currently shown. */
  search?: string;
}

/** The search box. Submitting it opens the web results. */
export function SearchForm({ search = '' }: SearchFormProps) {
  const navigate = useNavigate();

  function openResults(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const entered = String(new FormData(event.currentTarget).get('search') ?? '');
    void navigate(resultsUrl('/search', entered.trim()));
  }

  return (
    <form role="search" className={styles.form} onSubmit={openResults}>
      {/* The key resets the text when the search changes some other way, such as the Back button. */}
      <SearchField key={search} label="Search" name="search" defaultValue={search} />
    </form>
  );
}
