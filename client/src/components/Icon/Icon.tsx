import styles from './Icon.module.scss';

// Drawn on a 24 by 24 grid with one stroke width.
const paths = {
  search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM15.3 15.3 20 20',
  first: 'M17 6l-6 6 6 6M7 6v12',
  previous: 'M14.5 6l-6 6 6 6',
  next: 'M9.5 6l6 6-6 6',
  last: 'M7 6l6 6-6 6M17 6v12',
};

export interface IconProps {
  name: keyof typeof paths;
}

/** Decoration only. The button around it needs an accessible name. */
export function Icon({ name }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.icon}>
      <path d={paths[name]} />
    </svg>
  );
}
