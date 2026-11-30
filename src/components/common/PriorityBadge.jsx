import styles from './PriorityBadge.module.css';

const LABELS = { low: 'Low', medium: 'Medium', high: 'High' };

// Shows the priority as text, not just colour, so it works for colour-blind users too.
export function PriorityBadge({ priority }) {
  return (
    <span className={`${styles.badge} ${styles[priority]}`}>
      <span className="visually-hidden">Priority: </span>
      {LABELS[priority]}
    </span>
  );
}
