import { isBefore, parseISO } from 'date-fns';
import { buildDueAt } from './dates.js';
import { PRIORITIES, TITLE_MAX_LENGTH } from './constants.js';

/**
 * Checks raw form values. Returns an object of error messages keyed by field name;
 * an empty object means the form is valid.
 *
 * values: { title, description, date, time, priority, category }
 */
export function validateTask(values) {
  const errors = {};
  const title = values.title.trim();

  if (!title) {
    errors.title = 'Give your task a title.';
  } else if (title.length > TITLE_MAX_LENGTH) {
    errors.title = `Keep the title under ${TITLE_MAX_LENGTH} characters.`;
  }

  if (!values.date) {
    errors.date = 'Pick a due date.';
  } else if (!buildDueAt(values.date, values.time)) {
    errors.date = 'That date doesn’t exist. Check the day and month.';
  }

  if (!PRIORITIES.includes(values.priority)) {
    errors.priority = 'Choose low, medium or high.';
  }

  return errors;
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}

/** A gentle note (not an error) when a new task is already in the past. */
export function getDueWarning(values, now = new Date()) {
  const dueAt = buildDueAt(values.date, values.time);
  if (dueAt && isBefore(parseISO(dueAt), now)) {
    return 'This date is in the past, so the task will show as overdue.';
  }
  return '';
}
