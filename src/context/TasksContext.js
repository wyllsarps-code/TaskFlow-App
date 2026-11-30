import { createContext, useContext } from 'react';

// Lives in its own file (not with TasksProvider) because Vite's fast refresh
// works best when a .jsx file only exports components.
export const TasksContext = createContext(null);

/** Read tasks and task actions from anywhere inside <TasksProvider>. */
export function useTasksContext() {
  const context = useContext(TasksContext);
  if (!context) {
    // Fails loudly if someone forgets the provider, instead of "cannot read property of null".
    throw new Error('useTasksContext must be used inside <TasksProvider>.');
  }
  return context;
}
