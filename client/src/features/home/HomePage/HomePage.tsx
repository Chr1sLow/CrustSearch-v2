import { ButtonLink } from '../../../components/Button/Button.tsx';
import { Logo } from '../../../components/Logo/Logo.tsx';
import { SearchForm } from '../../../components/SearchForm/SearchForm.tsx';
import styles from './HomePage.module.scss';

export function HomePage() {
  return (
    <main className={styles.home}>
      <Logo size="large" />
      <SearchForm />
      <ButtonLink href="/api/lucky">I'm feeling lucky</ButtonLink>
    </main>
  );
}
