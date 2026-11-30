import { useEffect, useId, useRef } from 'react';
import { TaskForm } from './TaskForm.jsx';
import styles from './TaskFormDialog.module.css';

/**
 * Shows TaskForm in a native <dialog>. The browser gives us a lot for free:
 * Esc closes it, focus stays inside, the page behind can't be clicked, and
 * focus goes back to the button that opened it.
 */
export function TaskFormDialog({ open, task, categories, onSubmit, onClose }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  // Syncing React state with a browser API (showModal/close) is exactly what effects are for.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      // Fires on Esc and on dialog.close(), so React state stays in sync.
      onClose={onClose}
    >
      <div className={styles.header}>
        <h2 id={titleId} className={styles.title}>
          {task ? 'Edit task' : 'New task'}
        </h2>
        <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
          ×
        </button>
      </div>
      {/* Only mount the form while open, so it starts fresh every time.
          The key makes React reset it when switching between tasks. */}
      {open && (
        <TaskForm
          key={task?.id ?? 'new'}
          task={task}
          categories={categories}
          onSubmit={onSubmit}
          onCancel={onClose}
        />
      )}
    </dialog>
  );
}
