import { isDueToday, isOverdue, isWithinNextDays } from './dates.js';
import { ALL, SORT, STATUS, UPCOMING_DAYS, VIEW } from './constants.js';
import { sortTasks } from './taskSort.js';

// Pure helpers that answer questions about the task list. None of them change
// the tasks they're given; each returns a new array.

/** Unique, alphabetical list of the categories in use, for suggestions and filters. */
export function getCategories(tasks) {
  const names = new Set();
  for (const task of tasks) {
    if (task.category) names.add(task.category);
  }
  return [...names].sort((a, b) => a.localeCompare(b));
}

/** Does this task belong in the given view? */
export function isInView(task, view, now = new Date()) {
  const isActive = task.status === STATUS.ACTIVE;
  switch (view) {
    case VIEW.TODAY:
      // Overdue tasks stay in Today until they're done, so nothing late disappears.
      return isActive && (isDueToday(task.dueAt, now) || isOverdue(task, now));
    case VIEW.UPCOMING:
      return isActive && isWithinNextDays(task.dueAt, UPCOMING_DAYS, now);
    case VIEW.COMPLETED:
      return task.status === STATUS.COMPLETED;
    case VIEW.ALL:
    default:
      return true;
  }
}

export function filterByView(tasks, view, now = new Date()) {
  return tasks.filter((task) => isInView(task, view, now));
}

/** Case-insensitive title search. An empty query matches everything. */
export function matchesSearch(task, query) {
  const needle = query.trim().toLowerCase();
  return needle === '' || task.title.toLowerCase().includes(needle);
}

/** filters: { priority, category, status }, where 'all' means "don't filter on this". */
export function matchesFilters(task, filters) {
  return (
    (filters.priority === ALL || task.priority === filters.priority) &&
    (filters.category === ALL || task.category === filters.category) &&
    (filters.status === ALL || task.status === filters.status)
  );
}

export function applyFilters(tasks, { search = '', filters }) {
  return tasks.filter((task) => matchesSearch(task, search) && matchesFilters(task, filters));
}

/** The status filter only means something in the All view; elsewhere the view decides. */
export function showsStatusFilter(view) {
  return view === VIEW.ALL;
}

/** "Recently completed" is only offered in the Completed view. */
export function getEffectiveSort(view, sortBy) {
  return view !== VIEW.COMPLETED && sortBy === SORT.COMPLETED_AT ? SORT.DUE_AT : sortBy;
}

/**
 * The full pipeline, in one place: view → search and filters → sort.
 * App calls this once per render (inside useMemo).
 */
export function getVisibleTasks(tasks, { view, search, filters, sortBy, now = new Date() }) {
  const effectiveFilters = showsStatusFilter(view) ? filters : { ...filters, status: ALL };
  const inView = filterByView(tasks, view, now);
  const filtered = applyFilters(inView, { search, filters: effectiveFilters });
  return sortTasks(filtered, getEffectiveSort(view, sortBy), {
    pinOverdue: view !== VIEW.COMPLETED,
    now,
  });
}

/** How many tasks each view holds, for the counts on the tabs. */
export function countByView(tasks, now = new Date()) {
  const counts = {
    [VIEW.TODAY]: 0,
    [VIEW.UPCOMING]: 0,
    [VIEW.ALL]: tasks.length,
    [VIEW.COMPLETED]: 0,
  };
  for (const task of tasks) {
    if (isInView(task, VIEW.TODAY, now)) counts[VIEW.TODAY] += 1;
    if (isInView(task, VIEW.UPCOMING, now)) counts[VIEW.UPCOMING] += 1;
    if (isInView(task, VIEW.COMPLETED, now)) counts[VIEW.COMPLETED] += 1;
  }
  return counts;
}

/** True when the user has narrowed the list with search or filters. */
export function hasActiveFilters(search, filters) {
  return search.trim() !== '' || Object.values(filters).some((value) => value !== ALL);
}
