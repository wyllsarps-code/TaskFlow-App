import { useId } from 'react';
import styles from './Toolbar.module.css';

export function SearchInput({ value, onChange }) {
  const id = useId();
  return (
    <div className={`${styles.field} ${styles.search}`}>
      <label htmlFor={id} className={styles.label}>
        Search
      </label>
      <input
        id={id}
        type="search"
        className={styles.control}
        placeholder="Search by title"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
