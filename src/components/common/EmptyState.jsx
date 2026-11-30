import styles from './EmptyState.module.css';

export function EmptyState({ title, message, children }) {
  return (
    <div className={styles.empty}>
      <span className={styles.icon} aria-hidden="true">
        ✓
      </span>
      <h2 className={styles.title}>{title}</h2>
      {message && <p className={styles.message}>{message}</p>}
      {children}
    </div>
  );
}
