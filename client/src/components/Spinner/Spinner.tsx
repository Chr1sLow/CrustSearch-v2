import styles from './Spinner.module.scss';

export interface SpinnerProps {
  /** Read out by screen readers. */
  label: string;
}

export function Spinner({ label }: SpinnerProps) {
  return (
    <div role="status" className={styles.spinner}>
      <span className={styles.circle} />
      <span className={styles.label}>{label}</span>
    </div>
  );
}
