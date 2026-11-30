import { isOverdue } from './dates.js';
import { SORT } from './constants.js';

const PRIORITY_WEIGHT = { high: 3, medium: 2, low: 1 };

// Each comparator returns a negative number if `a` goes first, positive if `b` does.
// ISO date strings sort correctly as plain text, so localeCompare isn't needed for dates.
const byDueAt = (a, b) => (a.dueAt < b.dueAt ? -1 : a.dueAt > b.dueAt ? 1 : 0);
const byPriority = (a, b) => PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
const byNewest = (a, b) => (a.createdAt > b.createdAt ? -1 : a.createdAt < b.createdAt ? 1 : 0);
const byRecentlyCompleted = (a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? '');
const byTitle = (a, b) => a.title.localeCompare(b.title);

// Ties are broken by the next rule in the list, so the order is always predictable.
const COMPARATORS = {
  [SORT.DUE_AT]: [byDueAt, byPriority, byTitle],
  [SORT.PRIORITY]: [byPriority, byDueAt, byTitle],
  [SORT.CREATED_AT]: [byNewest, byTitle],
  [SORT.COMPLETED_AT]: [byRecentlyCompleted, byTitle],
};

function chain(comparators) {
  return (a, b) => {
    for (const compare of comparators) {
      const result = compare(a, b);
      if (result !== 0) return result;
    }
    return 0;
  };
}

/**
 * Returns a NEW sorted array. Array.prototype.sort sorts in place, which would
 * mutate React state, so we copy first.
 *
 * pinOverdue: overdue tasks go to the top whatever the sort, so late work is never buried.
 */
export function sortTasks(tasks, sortBy, { pinOverdue = true, now = new Date() } = {}) {
  const compare = chain(COMPARATORS[sortBy] ?? COMPARATORS[SORT.DUE_AT]);
  return [...tasks].sort((a, b) => {
    if (pinOverdue) {
      const overdueA = isOverdue(a, now);
      const overdueB = isOverdue(b, now);
      if (overdueA !== overdueB) return overdueA ? -1 : 1;
    }
    return compare(a, b);
  });
}
