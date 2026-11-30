import { STATUS } from './constants.js';
import { cleanChanges } from './taskSchema.js';

/**
 * Every change to the task list goes through here.
 *
 * Rules a reducer must follow:
 * 1. Never mutate `tasks`: always return a new array (or the same one if nothing changed).
 * 2. Stay pure: no crypto.randomUUID(), no new Date(), no localStorage.
 *    Anything random or time-based arrives inside the action. React's StrictMode
 *    runs updaters twice in development, and a pure reducer gives the same answer both times.
 */
export function tasksReducer(tasks, action) {
  switch (action.type) {
    case 'add':
      return [...tasks, action.task];

    case 'update': {
      const changes = cleanChanges(action.changes);
      if (!changes) return tasks;
      return tasks.map((task) => (task.id === action.id ? { ...task, ...changes } : task));
    }

    case 'remove':
      return tasks.filter((task) => task.id !== action.id);

    case 'toggle':
      return tasks.map((task) => {
        if (task.id !== action.id) return task;
        const isCompleting = task.status === STATUS.ACTIVE;
        return {
          ...task,
          status: isCompleting ? STATUS.COMPLETED : STATUS.ACTIVE,
          completedAt: isCompleting ? action.now : null,
        };
      });

    default:
      // A typo in an action type should fail loudly while developing, not silently do nothing.
      throw new Error(`Unknown task action: ${action.type}`);
  }
}
