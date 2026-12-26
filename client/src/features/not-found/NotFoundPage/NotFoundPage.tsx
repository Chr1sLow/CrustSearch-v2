import { Logo } from '../../../components/Logo/Logo.tsx';
import { SearchForm } from '../../../components/SearchForm/SearchForm.tsx';
import { useDocumentTitle } from '../../../lib/useDocumentTitle.ts';
import styles from './NotFoundPage.module.scss';

export function NotFoundPage() {
  useDocumentTitle('Page not found');

  return (
    <main className={styles.notFound}>
      <Logo size="large" />
      <h2 className={styles.title}>Page not found</h2>
      <SearchForm />
    </main>
  );
}
