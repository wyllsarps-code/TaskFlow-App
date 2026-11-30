import { useId, useState } from 'react';
import styles from './Toolbar.module.css';

/**
 * Search is always visible. On phones the filters and sort fold away behind a
 * "Filters" button so the tasks aren't pushed off the screen; from 768px they
 * are always shown and the button is hidden.
 */
export function Toolbar({ search, filtersSlot, activeFilterCount = 0 }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <section className={styles.toolbar} aria-label="Search, filter and sort">
      <div className={styles.searchRow}>
        {search}
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((isOpen) => !isOpen)}
        >
          Filters
          {activeFilterCount > 0 && (
            <span className={styles.toggleCount}>
              {activeFilterCount}
              <span className="visually-hidden"> active</span>
            </span>
          )}
        </button>
      </div>
      <div id={panelId} className={styles.filters} data-open={open}>
        {filtersSlot}
      </div>
    </section>
  );
}
