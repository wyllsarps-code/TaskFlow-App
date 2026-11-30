// Pure helpers that answer questions about the task list.
// Phase 5 adds view, search and filter functions here.

/** Unique, alphabetical list of the categories in use, for suggestions and filters. */
export function getCategories(tasks) {
  const names = new Set();
  for (const task of tasks) {
    if (task.category) names.add(task.category);
  }
  return [...names].sort((a, b) => a.localeCompare(b));
}
