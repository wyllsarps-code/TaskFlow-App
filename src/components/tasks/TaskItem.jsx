import { useId, useState } from 'react';
import { useTasksContext } from '../../context/TasksContext.js';
import { STATUS } from '../../utils/constants.js';
import { formatDue, isOverdue } from '../../utils/dates.js';
import buttons from '../common/Button.module.css';
import { PriorityBadge } from '../common/PriorityBadge.jsx';
import styles from './TaskItem.module.css';

export function TaskItem({ task, now = new Date(), onEdit }) {
  const { toggleTask, deleteTask, announce } = useTasksContext();
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const checkboxId = useId();

  const isCompleted = task.status === STATUS.COMPLETED;
  // Worked out on every render, never stored: it changes as time passes.
  const overdue = isOverdue(task, now);

  function handleToggle() {
    toggleTask(task.id);
    announce(isCompleted ? `"${task.title}" marked as active.` : `"${task.title}" completed.`);
  }

  function handleDelete() {
    deleteTask(task.id);
    announce(`"${task.title}" deleted.`);
  }

  const className = [styles.item, isCompleted && styles.completed, overdue && styles.overdue]
    .filter(Boolean)
    .join(' ');

  return (
    <li className={className}>
      <input
        id={checkboxId}
        type="checkbox"
        className={styles.checkbox}
        checked={isCompleted}
        onChange={handleToggle}
      />

      <div className={styles.body}>
        {/* The title is the checkbox's label, so clicking it toggles the task too. */}
        <label htmlFor={checkboxId} className={styles.title}>
          {task.title}
        </label>
        {task.description && <p className={styles.description}>{task.description}</p>}

        <div className={styles.meta}>
          <time dateTime={task.dueAt} className={styles.due}>
            {formatDue(task.dueAt, now)}
          </time>
          {overdue && (
            // Icon + text + colour: never rely on colour alone.
            <span className={styles.overdueFlag}>
              <span aria-hidden="true">⚠</span> Overdue
            </span>
          )}
          <PriorityBadge priority={task.priority} />
          {task.category && <span className={styles.category}>#{task.category}</span>}
        </div>
      </div>

      {/* aria-label adds the task title, so a screen reader hears "Edit Buy milk"
          instead of a list full of identical "Edit" buttons. */}
      <div className={styles.actions}>
        {confirmingDelete ? (
          <>
            <button
              type="button"
              className={`${buttons.danger} ${buttons.small}`}
              onClick={handleDelete}
              aria-label={`Confirm delete ${task.title}`}
              autoFocus
            >
              Confirm delete
            </button>
            <button
              type="button"
              className={buttons.ghost}
              onClick={() => setConfirmingDelete(false)}
            >
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className={buttons.ghost}
              onClick={() => onEdit(task)}
              aria-label={`Edit ${task.title}`}
            >
              Edit
            </button>
            <button
              type="button"
              className={buttons.ghost}
              onClick={() => setConfirmingDelete(true)}
              aria-label={`Delete ${task.title}`}
            >
              Delete
            </button>
          </>
        )}
      </div>
    </li>
  );
}
