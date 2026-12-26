import type { ComponentProps } from 'react';
import styles from './Button.module.scss';

export type ButtonProps = Omit<ComponentProps<'button'>, 'className'>;
export type ButtonLinkProps = Omit<ComponentProps<'a'>, 'className'>;

export function Button(props: ButtonProps) {
  return <button type="button" {...props} className={styles.button} />;
}

/** A link that looks like a button. It loads the address in full, so it can point at the API. */
export function ButtonLink(props: ButtonLinkProps) {
  return <a {...props} className={styles.button} />;
}
