import { render } from '@testing-library/react';
import { createElement } from 'react';
import { TasksProvider } from '../context/TasksProvider.jsx';
import { STORAGE_KEY } from '../utils/constants.js';
import { serializeTasks } from '../utils/taskSchema.js';

// Shared test helpers. This is a .js file (no JSX) so Vite's fast-refresh lint
// rule doesn't complain about a non-component export.

/** A valid task with sensible defaults; override only what a test cares about. */
export function makeTask(overrides = {}) {
  return {
    id: overrides.id ?? crypto.randomUUID(),
    title: 'Test task',
    description: '',
    dueAt: new Date(2030, 0, 15, 9, 0).toISOString(),
    priority: 'medium',
    category: '',
    status: 'active',
    createdAt: new Date(2030, 0, 1, 9, 0).toISOString(),
    completedAt: null,
    ...overrides,
  };
}

/** Saves tasks to localStorage, exactly as the app would. */
export function seedTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(serializeTasks(tasks)));
}

/** Renders UI inside <TasksProvider>, optionally starting with some saved tasks. */
export function renderWithTasks(ui, { tasks = [] } = {}) {
  seedTasks(tasks);
  return render(createElement(TasksProvider, null, ui));
}
