import buttons from '../common/Button.module.css';
import styles from './Header.module.css';

export function Header({ activeCount, overdueCount, onNewTask }) {
  return (
    <header className={styles.header}>
      <div>
        <h1 className={styles.title}>TaskFlow</h1>
        <p className={styles.summary}>
          {activeCount === 0
            ? 'All clear. Nothing on your plate.'
            : `${activeCount} active${overdueCount > 0 ? ` · ${overdueCount} overdue` : ''}`}
        </p>
      </div>
      <button type="button" className={buttons.primary} onClick={onNewTask}>
        <span aria-hidden="true">+</span> New task
      </button>
    </header>
  );
}
