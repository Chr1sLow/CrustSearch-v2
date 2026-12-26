import type { ReactNode } from 'react';
import { Logo } from '../Logo/Logo.tsx';
import { ResultTabs } from '../ResultTabs/ResultTabs.tsx';
import { SearchForm } from '../SearchForm/SearchForm.tsx';
import styles from './ResultsLayout.module.scss';

export interface ResultsLayoutProps {
  search: string;
  children: ReactNode;
}

/** The frame around web and image results: logo, search box and tabs on top. */
export function ResultsLayout({ search, children }: ResultsLayoutProps) {
  return (
    <>
      <header>
        <div className={styles.top}>
          <div className={styles.logo}>
            <Logo size="small" />
          </div>
          <div className={styles.search}>
            <SearchForm search={search} />
          </div>
        </div>
        <ResultTabs search={search} />
        <hr className={styles.divider} />
      </header>
      <main>{children}</main>
    </>
  );
}
