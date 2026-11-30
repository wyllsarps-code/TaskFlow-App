import { useId } from 'react';
import styles from './Toolbar.module.css';

// One labelled <select>. Small enough to live next to the component that uses it.
function FilterSelect({ label, value, options, onChange }) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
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

const PRIORITY_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
];

/**
 * filters: { priority, category, status }. Each is 'all' or a specific value.
 * showStatus: hide the status filter in views that already decide the status.
 */
export function FilterControls({ filters, categories, showStatus = true, onChange }) {
  const categoryOptions = [
    { value: 'all', label: 'All' },
    ...categories.map((name) => ({ value: name, label: name })),
  ];

  // Returns a new object instead of changing `filters`: same no-mutation rule as the reducer.
  const update = (key) => (value) => onChange({ ...filters, [key]: value });

  return (
    <>
      <FilterSelect
        label="Priority"
        value={filters.priority}
        options={PRIORITY_OPTIONS}
        onChange={update('priority')}
      />
      <FilterSelect
        label="Category"
        value={filters.category}
        options={categoryOptions}
        onChange={update('category')}
      />
      {showStatus && (
        <FilterSelect
          label="Status"
          value={filters.status}
          options={STATUS_OPTIONS}
          onChange={update('status')}
        />
      )}
    </>
  );
}
