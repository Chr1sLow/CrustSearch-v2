import { Logo } from '../../../components/Logo/Logo.tsx';
import styles from './NotFoundPage.module.scss';

export function NotFoundPage() {
  return (
    <main className={styles.notFound}>
      <Logo size="large" />
      <h2 className={styles.title}>Page not found</h2>
    </main>
  );
}
