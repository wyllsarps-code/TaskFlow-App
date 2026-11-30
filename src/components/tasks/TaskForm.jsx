import { useId, useRef, useState } from 'react';
import { DEFAULT_PRIORITY, TITLE_MAX_LENGTH } from '../../utils/constants.js';
import { buildDueAt, splitDueAt } from '../../utils/dates.js';
import { getDueWarning, hasErrors, validateTask } from '../../utils/taskValidation.js';
import buttons from '../common/Button.module.css';
import styles from './TaskForm.module.css';

// Order matters: on submit we focus the first field that has an error.
const FIELD_ORDER = ['title', 'date', 'priority'];

function toFormValues(task) {
  if (!task) {
    return {
      title: '',
      description: '',
      date: '',
      time: '',
      priority: DEFAULT_PRIORITY,
      category: '',
    };
  }
  return {
    title: task.title,
    description: task.description,
    ...splitDueAt(task.dueAt),
    priority: task.priority,
    category: task.category,
  };
}

/**
 * Add and edit form. Pass `task` to edit; leave it out to add.
 * onSubmit receives clean values ready for addTask/updateTask:
 * { title, description, dueAt, priority, category }
 */
export function TaskForm({ task, categories = [], onSubmit, onCancel }) {
  const [values, setValues] = useState(() => toFormValues(task));
  const [errors, setErrors] = useState({});
  const fieldRefs = useRef({});
  const id = useId();
  const isEditing = Boolean(task);

  // Warn (don't block) when a new task is already overdue.
  const dueWarning = isEditing ? '' : getDueWarning(values);

  function handleChange(event) {
    const { name, value } = event.target;
    // Functional update: always builds on the latest values, never a stale copy.
    setValues((prev) => ({ ...prev, [name]: value }));
    // Once a field has an error, re-check it while the user fixes it.
    if (errors[name] || (name === 'time' && errors.date)) {
      setErrors(validateTask({ ...values, [name]: value }));
    }
  }

  function handleSubmit(event) {
    event.preventDefault(); // stop the browser reloading the page
    const nextErrors = validateTask(values);
    setErrors(nextErrors);

    if (hasErrors(nextErrors)) {
      const firstInvalid = FIELD_ORDER.find((field) => nextErrors[field]);
      fieldRefs.current[firstInvalid]?.focus();
      return;
    }

    onSubmit({
      title: values.title,
      description: values.description,
      dueAt: buildDueAt(values.date, values.time),
      priority: values.priority,
      category: values.category,
    });
  }

  // Wires an input to its error message for screen readers.
  const errorProps = (name) =>
    errors[name]
      ? { 'aria-invalid': true, 'aria-describedby': `${id}-${name}-error` }
      : { 'aria-invalid': false };

  // A plain function, not a component: defining a component inside another
  // component makes React treat it as new on every render and remount it.
  const renderError = (name) =>
    errors[name] ? (
      <p id={`${id}-${name}-error`} className={styles.error}>
        {errors[name]}
      </p>
    ) : null;

  return (
    // noValidate: we show our own friendly inline messages instead of browser pop-ups.
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.field}>
        <label htmlFor={`${id}-title`} className={styles.label}>
          Title <span aria-hidden="true">*</span>
        </label>
        <input
          id={`${id}-title`}
          name="title"
          className={styles.control}
          value={values.title}
          onChange={handleChange}
          maxLength={TITLE_MAX_LENGTH + 20}
          autoComplete="off"
          required
          ref={(el) => (fieldRefs.current.title = el)}
          {...errorProps('title')}
        />
        {renderError('title')}
      </div>

      <div className={styles.field}>
        <label htmlFor={`${id}-description`} className={styles.label}>
          Description <span className={styles.optional}>(optional)</span>
        </label>
        <textarea
          id={`${id}-description`}
          name="description"
          className={styles.control}
          rows={3}
          value={values.description}
          onChange={handleChange}
        />
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor={`${id}-date`} className={styles.label}>
            Due date <span aria-hidden="true">*</span>
          </label>
          <input
            id={`${id}-date`}
            name="date"
            type="date"
            className={styles.control}
            value={values.date}
            onChange={handleChange}
            required
            ref={(el) => (fieldRefs.current.date = el)}
            {...errorProps('date')}
          />
          {renderError('date')}
        </div>

        <div className={styles.field}>
          <label htmlFor={`${id}-time`} className={styles.label}>
            Time <span className={styles.optional}>(optional)</span>
          </label>
          <input
            id={`${id}-time`}
            name="time"
            type="time"
            className={styles.control}
            value={values.time}
            onChange={handleChange}
            aria-describedby={`${id}-time-hint`}
          />
          <p id={`${id}-time-hint`} className={styles.hint}>
            Leave empty for end of day.
          </p>
        </div>
      </div>

      {dueWarning && (
        <p className={styles.warning} role="note">
          {dueWarning}
        </p>
      )}

      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor={`${id}-priority`} className={styles.label}>
            Priority
          </label>
          <select
            id={`${id}-priority`}
            name="priority"
            className={styles.control}
            value={values.priority}
            onChange={handleChange}
            ref={(el) => (fieldRefs.current.priority = el)}
            {...errorProps('priority')}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          {renderError('priority')}
        </div>

        <div className={styles.field}>
          <label htmlFor={`${id}-category`} className={styles.label}>
            Category <span className={styles.optional}>(optional)</span>
          </label>
          <input
            id={`${id}-category`}
            name="category"
            className={styles.control}
            value={values.category}
            onChange={handleChange}
            list={`${id}-categories`}
            placeholder="e.g. Work"
            autoComplete="off"
          />
          {/* Suggests categories you've already used, but still allows new ones. */}
          <datalist id={`${id}-categories`}>
            {categories.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
        </div>
      </div>

      <div className={styles.actions}>
        <button type="button" className={buttons.secondary} onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className={buttons.primary}>
          {isEditing ? 'Save changes' : 'Add task'}
        </button>
      </div>
    </form>
  );
}
