import {
  addDays,
  endOfDay,
  format,
  isAfter,
  isBefore,
  isSameDay,
  isValid,
  parseISO,
} from 'date-fns';
import { END_OF_DAY_TIME, STATUS } from './constants.js';

// Every function that cares about "now" takes it as an argument (defaulting to
// the real time). Tests can then pretend it's any moment they like.

/** True if value is an ISO date string that parses to a real date. */
export function isValidDueAt(value) {
  return typeof value === 'string' && isValid(parseISO(value));
}

/**
 * Combines the form's date ("2026-12-02") and optional time ("17:00") into one
 * ISO string. Returns null for missing or impossible dates.
 *
 * Why parseISO and not new Date("2026-12-02")? new Date treats a date-only string
 * as UTC midnight, which is the previous evening in the Americas.
 * parseISO treats it as local time, which is what the user meant.
 */
export function buildDueAt(dateString, timeString) {
  if (!dateString) return null;
  const local = parseISO(`${dateString}T${timeString || END_OF_DAY_TIME}`);
  return isValid(local) ? local.toISOString() : null;
}

/** The reverse of buildDueAt: turns a stored dueAt back into form values. */
export function splitDueAt(dueAt) {
  if (!isValidDueAt(dueAt)) return { date: '', time: '' };
  const date = parseISO(dueAt);
  return { date: format(date, 'yyyy-MM-dd'), time: format(date, 'HH:mm') };
}

/** Overdue = still active and the due moment has passed. Never stored, always derived. */
export function isOverdue(task, now = new Date()) {
  return (
    task.status === STATUS.ACTIVE && isValidDueAt(task.dueAt) && isBefore(parseISO(task.dueAt), now)
  );
}

export function isDueToday(dueAt, now = new Date()) {
  return isValidDueAt(dueAt) && isSameDay(parseISO(dueAt), now);
}

/** Due after today, up to and including the end of the day `days` from now. */
export function isWithinNextDays(dueAt, days, now = new Date()) {
  if (!isValidDueAt(dueAt)) return false;
  const due = parseISO(dueAt);
  return isAfter(due, endOfDay(now)) && !isAfter(due, endOfDay(addDays(now, days)));
}

/** Friendly label: "Today, 5:00 PM", "Tomorrow, 9:30 AM" or "Wed, Dec 2, 5:00 PM". */
export function formatDue(dueAt, now = new Date()) {
  if (!isValidDueAt(dueAt)) return 'No date';
  const due = parseISO(dueAt);
  const time = format(due, 'h:mm a');
  if (isSameDay(due, now)) return `Today, ${time}`;
  if (isSameDay(due, addDays(now, 1))) return `Tomorrow, ${time}`;
  const sameYear = due.getFullYear() === now.getFullYear();
  return `${format(due, sameYear ? 'EEE, MMM d' : 'EEE, MMM d, yyyy')}, ${time}`;
}
