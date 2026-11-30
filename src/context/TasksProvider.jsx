import { useCallback, useMemo, useState } from 'react';
import { useTasks } from '../hooks/useTasks.js';
import { TasksContext } from './TasksContext.js';

export function TasksProvider({ children }) {
  const { tasks, addTask, updateTask, deleteTask, toggleTask, storageError } = useTasks();

  // The latest message for screen readers ("Task added"). LiveRegion reads it.
  const [announcement, setAnnouncement] = useState('');
  const announce = useCallback((message) => setAnnouncement(message), []);

  // Without useMemo this object would be brand new on every render, and every
  // component using the context would re-render even when nothing changed.
  const value = useMemo(
    () => ({
      tasks,
      storageError,
      announcement,
      announce,
      addTask,
      updateTask,
      deleteTask,
      toggleTask,
    }),
    [tasks, storageError, announcement, announce, addTask, updateTask, deleteTask, toggleTask],
  );

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
}
