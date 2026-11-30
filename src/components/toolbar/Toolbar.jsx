import styles from './Toolbar.module.css';

// Groups the search, filter and sort controls. Layout only: it holds no state.
export function Toolbar({ children }) {
  return (
    <section className={styles.toolbar} aria-label="Search, filter and sort">
      {children}
    </section>
  );
}
