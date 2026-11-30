import styles from './App.module.css';

// Temporary shell for Phase 2. It proves the styles and tooling work;
// the real layout replaces it in Phase 4.
function App() {
  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <h1 className={styles.title}>TaskFlow</h1>
        <p className={styles.tagline}>Your day, in order.</p>
      </header>

      <main className={styles.main}>
        <section className={styles.card} aria-labelledby="setup-heading">
          <h2 id="setup-heading">Setup complete</h2>
          <p className={styles.muted}>
            Vite, ESLint, Prettier, Vitest and the design tokens are ready. Tasks arrive in Phase 3.
          </p>
          <ul className={styles.swatches} role="list" aria-label="Priority colours">
            <li className={`${styles.badge} ${styles.high}`}>High</li>
            <li className={`${styles.badge} ${styles.medium}`}>Medium</li>
            <li className={`${styles.badge} ${styles.low}`}>Low</li>
          </ul>
          <button type="button" className={styles.button}>
            Tab to me to see the focus ring
          </button>
        </section>
      </main>
    </div>
  );
}

export default App;
