import { type ReactNode, useEffect, useRef, useState } from 'react';
import { useLocation, useViewTransitionState } from 'react-router';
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
  const main = useRef<HTMLElement>(null);
  const { key } = useLocation();
  // Only the first render counts: true when this page replaces the home page.
  const [arriving] = useState(useViewTransitionState('/'));

  // The browser only resets the focus when it loads a page itself. After a search, a tab or a page
  // number, the next Tab press should reach the first result. 'default' is a page loaded in full.
  useEffect(() => {
    if (key !== 'default') main.current?.focus({ preventScroll: true });
  }, [key]);

  return (
    <>
      <header className={arriving ? `${styles.header} ${styles.arriving}` : styles.header}>
        <Logo size="small" />
        <SearchForm search={search} />
        <ResultTabs search={search} />
      </header>
      <main ref={main} tabIndex={-1} className={styles.main}>
        {children}
      </main>
    </>
  );
}
