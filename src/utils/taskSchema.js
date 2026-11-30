import { isValidDueAt } from './dates.js';
import {
  DEFAULT_PRIORITY,
  PRIORITIES,
  STATUS,
  STATUSES,
  STORAGE_VERSION,
  TITLE_MAX_LENGTH,
} from './constants.js';

// The fields a user is allowed to change when editing. Status has its own
// action (toggle), and id/createdAt never change.
export const EDITABLE_FIELDS = ['title', 'description', 'dueAt', 'priority', 'category'];

function cleanText(value, maxLength = Infinity) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

/**
 * Builds a complete, valid task from form values.
 * Throws if the title or date is missing: the form (Phase 4) shows friendly
 * errors first, so this is a last line of defence against bad data.
 *
 * `id` and `now` are options so tests can pass fixed values.
 */
export function createTask(values, { id = crypto.randomUUID(), now = new Date() } = {}) {
  const title = cleanText(values.title, TITLE_MAX_LENGTH);
  if (!title) throw new Error('A task needs a title.');
  if (!isValidDueAt(values.dueAt)) throw new Error('A task needs a valid due date.');

  return {
    id,
    title,
    description: cleanText(values.description),
    dueAt: values.dueAt,
    priority: PRIORITIES.includes(values.priority) ? values.priority : DEFAULT_PRIORITY,
    category: cleanText(values.category),
    status: STATUS.ACTIVE,
    createdAt: now.toISOString(),
    completedAt: null,
  };
}

/**
 * Keeps only the editable fields from `changes` and cleans them.
 * Returns null if the changes would make the task invalid.
 */
export function cleanChanges(changes) {
  const cleaned = {};
  for (const field of EDITABLE_FIELDS) {
    if (!(field in changes)) continue;
    cleaned[field] = changes[field];
  }
  if ('title' in cleaned) {
    cleaned.title = cleanText(cleaned.title, TITLE_MAX_LENGTH);
    if (!cleaned.title) return null;
  }
  if ('dueAt' in cleaned && !isValidDueAt(cleaned.dueAt)) return null;
  if ('priority' in cleaned && !PRIORITIES.includes(cleaned.priority)) return null;
  if ('description' in cleaned) cleaned.description = cleanText(cleaned.description);
  if ('category' in cleaned) cleaned.category = cleanText(cleaned.category);
  return cleaned;
}

/**
 * Repairs one task read from storage. Returns null when it can't be saved:
 * no id, no title or no valid date. Missing optional fields get safe defaults.
 */
export function sanitizeTask(raw, now = new Date()) {
  if (!raw || typeof raw !== 'object') return null;

  const id = typeof raw.id === 'string' ? raw.id.trim() : '';
  const title = cleanText(raw.title, TITLE_MAX_LENGTH);
  if (!id || !title || !isValidDueAt(raw.dueAt)) return null;

  const status = STATUSES.includes(raw.status) ? raw.status : STATUS.ACTIVE;
  const completedAt =
    status === STATUS.COMPLETED && isValidDueAt(raw.completedAt) ? raw.completedAt : null;

  return {
    id,
    title,
    description: cleanText(raw.description),
    dueAt: raw.dueAt,
    priority: PRIORITIES.includes(raw.priority) ? raw.priority : DEFAULT_PRIORITY,
    category: cleanText(raw.category),
    status,
    createdAt: isValidDueAt(raw.createdAt) ? raw.createdAt : now.toISOString(),
    completedAt,
  };
}

/**
 * Repairs a whole list. Broken items are dropped, and duplicate ids are
 * removed because React needs unique keys.
 */
export function sanitizeTasks(raw, now = new Date()) {
  if (!Array.isArray(raw)) return [];
  const seenIds = new Set();
  const tasks = [];
  for (const item of raw) {
    const task = sanitizeTask(item, now);
    if (!task || seenIds.has(task.id)) continue;
    seenIds.add(task.id);
    tasks.push(task);
  }
  return tasks;
}

/** What we save: the list wrapped with a version, so future changes can migrate old data. */
export function serializeTasks(tasks) {
  return { version: STORAGE_VERSION, tasks };
}

/** What we load: accepts the versioned shape (or a bare array) and repairs it. */
export function deserializeTasks(stored) {
  if (Array.isArray(stored)) return sanitizeTasks(stored);
  if (stored && stored.version === STORAGE_VERSION) return sanitizeTasks(stored.tasks);
  return [];
}
