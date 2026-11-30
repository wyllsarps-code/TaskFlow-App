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

export const SORT_OPTIONS = [
  { value: 'dueAt', label: 'Due date' },
  { value: 'priority', label: 'Priority' },
  { value: 'createdAt', label: 'Newest first' },
];
export const DEFAULT_SORT = 'dueAt';
