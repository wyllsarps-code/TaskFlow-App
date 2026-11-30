import { useId } from 'react';
import { SORT_OPTIONS } from '../../utils/constants.js';
import styles from './Toolbar.module.css';

export function SortSelect({ value, options = SORT_OPTIONS, onChange }) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        Sort by
      </label>
      <select
        id={id}
        className={styles.control}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
