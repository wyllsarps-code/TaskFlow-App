import { useCallback } from 'react';
import { STORAGE_KEY } from '../utils/constants.js';
import { createTask, deserializeTasks, serializeTasks } from '../utils/taskSchema.js';
import { tasksReducer } from '../utils/tasksReducer.js';
import { useLocalStorage } from './useLocalStorage.js';

const STORAGE_OPTIONS = { serialize: serializeTasks, deserialize: deserializeTasks };

/**
 * The only way components change tasks.
 *
 * Why not useReducer? useReducer keeps state in memory only. We want the state to
 * live in localStorage, so we keep useLocalStorage as the store and run our pure
 * reducer through a functional update: setTasks(prev => tasksReducer(prev, action)).
 * Same benefits (one place for every change, easy tests), plus persistence.
 */
export function useTasks() {
  const [tasks, setTasks, storageError] = useLocalStorage(STORAGE_KEY, [], STORAGE_OPTIONS);

  // useCallback keeps these functions the same between renders. That matters in
  // Phase 4 when they go into Context: new functions every render would make
  // every consumer re-render.
  const dispatch = useCallback(
    (action) => setTasks((prev) => tasksReducer(prev, action)),
    [setTasks],
  );

  /** Throws if values are invalid; returns the new task (handy for "Task added" messages). */
  const addTask = useCallback(
    (values) => {
      const task = createTask(values);
      dispatch({ type: 'add', task });
      return task;
    },
    [dispatch],
  );

  const updateTask = useCallback(
    (id, changes) => dispatch({ type: 'update', id, changes }),
    [dispatch],
  );

  const deleteTask = useCallback((id) => dispatch({ type: 'remove', id }), [dispatch]);

  const toggleTask = useCallback(
    (id) => dispatch({ type: 'toggle', id, now: new Date().toISOString() }),
    [dispatch],
  );

  return { tasks, addTask, updateTask, deleteTask, toggleTask, storageError };
}
