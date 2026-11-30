// Shared values used across the app. Keeping them here means a typo like
// 'hgih' becomes an undefined import (caught by ESLint) instead of a silent bug.

export const STORAGE_KEY = 'taskflow:v1';
export const STORAGE_VERSION = 1;

export const PRIORITY = Object.freeze({
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
});
export const PRIORITIES = Object.values(PRIORITY);
export const DEFAULT_PRIORITY = PRIORITY.MEDIUM;

export const STATUS = Object.freeze({
  ACTIVE: 'active',
  COMPLETED: 'completed',
});
export const STATUSES = Object.values(STATUS);

export const VIEW = Object.freeze({
  TODAY: 'today',
  UPCOMING: 'upcoming',
  ALL: 'all',
  COMPLETED: 'completed',
});

export const UPCOMING_DAYS = 7;

// Used when the user picks a date but no time: the task is due by the end of that day.
export const END_OF_DAY_TIME = '23:59';

export const TITLE_MAX_LENGTH = 100;

export const SORT = Object.freeze({
  DUE_AT: 'dueAt',
  PRIORITY: 'priority',
  CREATED_AT: 'createdAt',
  COMPLETED_AT: 'completedAt',
});

export const SORT_OPTIONS = [
  { value: SORT.DUE_AT, label: 'Due date' },
  { value: SORT.PRIORITY, label: 'Priority' },
  { value: SORT.CREATED_AT, label: 'Newest first' },
];
// Only offered in the Completed view, where it's the most useful order.
export const COMPLETED_SORT_OPTION = { value: SORT.COMPLETED_AT, label: 'Recently completed' };
export const DEFAULT_SORT = SORT.DUE_AT;

export const VIEW_OPTIONS = [
  { value: VIEW.TODAY, label: 'Today' },
  { value: VIEW.UPCOMING, label: 'Upcoming' },
  { value: VIEW.ALL, label: 'All' },
  { value: VIEW.COMPLETED, label: 'Completed' },
];
export const DEFAULT_VIEW = VIEW.TODAY;
// Ids that link each view tab to the task panel it controls (ARIA tabs pattern).
export const VIEW_PANEL_ID = 'view-panel';
export const getViewTabId = (view) => `view-tab-${view}`;

export const ALL = 'all';
export const DEFAULT_FILTERS = Object.freeze({ priority: ALL, category: ALL, status: ALL });
