import clsx from 'clsx';
import styles from './LoadingState.module.css';

export function LoadingState({ message = 'Loading…', fullPage = false }) {
  return (
    <div className={clsx(styles.loading, fullPage && styles.fullPage)} role="status">
      <span className={styles.bar} aria-hidden="true" />
      <span className={styles.message}>{message}</span>
    </div>
  );
}
