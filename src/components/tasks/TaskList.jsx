import { EmptyState } from '../common/EmptyState.jsx';
import { TaskItem } from './TaskItem.jsx';
import styles from './TaskList.module.css';

export function TaskList({ tasks, onEdit, emptyTitle, emptyMessage }) {
  if (tasks.length === 0) {
    return <EmptyState title={emptyTitle} message={emptyMessage} />;
  }

  return (
    // role="list" keeps list semantics in Safari when list-style is removed.
    <ul className={styles.list} role="list">
      {tasks.map((task) => (
        // Key by the task's id, never by array index: indexes shift when you
        // delete or sort, and React would mix up which row is which.
        <TaskItem key={task.id} task={task} onEdit={onEdit} />
      ))}
    </ul>
  );
}
