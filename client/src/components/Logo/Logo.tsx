import { Link } from 'react-router';
import styles from './Logo.module.scss';

export interface LogoProps {
  size: 'large' | 'small';
}

/** The site name, linked to the home page. It is the main heading of every page. */
export function Logo({ size }: LogoProps) {
  return (
    <h1 className={styles[size]}>
      <Link to="/" viewTransition className={styles.link}>
        Crust Search
      </Link>
    </h1>
  );
}
