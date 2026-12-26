import type { SubmitEvent } from 'react';
import { useNavigate } from 'react-router';
import { resultsUrl } from '../../lib/resultsUrl.ts';
import { Icon } from '../Icon/Icon.tsx';
import { SearchField } from '../SearchField/SearchField.tsx';
import styles from './SearchForm.module.scss';

export interface SearchFormProps {
  /** The search that is currently shown. Left out on pages without results. */
  search?: string;
  autoFocus?: boolean;
}

/** The search box. Submitting it opens the web results. */
export function SearchForm({ search, autoFocus }: SearchFormProps) {
  const navigate = useNavigate();

  function openResults(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const entered = String(new FormData(event.currentTarget).get('search') ?? '').trim();
    // The box only moves when it goes up to the header, not on a new search from there.
    if (entered) void navigate(resultsUrl('/search', entered), { viewTransition: search === undefined });
    else event.currentTarget.querySelector('input')?.focus();
  }

  return (
    <form role="search" className={styles.form} onSubmit={openResults}>
      {/* The key resets the text when the search changes some other way, such as the Back button. */}
      <SearchField key={search} label="Search" name="search" defaultValue={search ?? ''} autoFocus={autoFocus} />
      <button type="submit" aria-label="Search" className={styles.submit}>
        <Icon name="search" />
      </button>
    </form>
  );
}
