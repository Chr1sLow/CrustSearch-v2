import { Button } from '../Button/Button.tsx';
import styles from './ErrorMessage.module.scss';

export interface ErrorMessageProps {
  message: string;
  onRetry: () => void;
}

export function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <div role="alert" className={styles.error}>
      <p className={styles.message}>{message}</p>
      <Button onClick={onRetry}>Try again</Button>
    </div>
  );
}
