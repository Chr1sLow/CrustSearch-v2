import type { ComponentProps } from 'react';
import styles from './SearchField.module.scss';

export interface SearchFieldProps extends Omit<ComponentProps<'input'>, 'className' | 'aria-label' | 'type'> {
  /** The accessible name, also shown as the placeholder. */
  label: string;
}

export function SearchField({ label, ...rest }: SearchFieldProps) {
  return (
    <input
      type="text"
      autoComplete="off"
      autoCapitalize="none"
      spellCheck={false}
      enterKeyHint="search"
      placeholder={label}
      {...rest}
      aria-label={label}
      className={styles.field}
    />
  );
}
