import { useState } from 'react';
import { Header } from './components/layout/Header.jsx';
import { LiveRegion } from './components/common/LiveRegion.jsx';
import { TaskFormDialog } from './components/tasks/TaskFormDialog.jsx';
import { TaskList } from './components/tasks/TaskList.jsx';
import { FilterControls } from './components/toolbar/FilterControls.jsx';
import { SearchInput } from './components/toolbar/SearchInput.jsx';
import { SortSelect } from './components/toolbar/SortSelect.jsx';
import { Toolbar } from './components/toolbar/Toolbar.jsx';
import { useTasksContext } from './context/TasksContext.js';
import { TasksProvider } from './context/TasksProvider.jsx';
import { DEFAULT_SORT, STATUS } from './utils/constants.js';
import { isOverdue } from './utils/dates.js';
import { getCategories } from './utils/taskFilters.js';
import styles from './App.module.css';

const DEFAULT_FILTERS = { priority: 'all', category: 'all', status: 'all' };

function TaskFlow() {
  const { tasks, addTask, updateTask, announce, announcement, storageError } = useTasksContext();

  // UI state lives here because Header, the toolbar, the list and the dialog all need it.
  const [dialog, setDialog] = useState({ open: false, task: null });
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [sortBy, setSortBy] = useState(DEFAULT_SORT);

  // Derived values: calculated from tasks on each render, never stored in state.
  const activeCount = tasks.filter((task) => task.status === STATUS.ACTIVE).length;
  const overdueCount = tasks.filter((task) => isOverdue(task)).length;
  const categories = getCategories(tasks);

  // Phase 5 turns this into the real view → filter → sort pipeline using
  // search, filters and sortBy. For now the list shows every task.
  const visibleTasks = tasks;

  const openNewTask = () => setDialog({ open: true, task: null });
  const openEditTask = (task) => setDialog({ open: true, task });
  const closeDialog = () => setDialog({ open: false, task: null });

  function handleSubmit(values) {
    if (dialog.task) {
      updateTask(dialog.task.id, values);
      announce(`"${values.title.trim()}" updated.`);
    } else {
      const task = addTask(values);
      announce(`"${task.title}" added.`);
    }
    closeDialog();
  }

  return (
    <div className={styles.app}>
      <Header activeCount={activeCount} overdueCount={overdueCount} onNewTask={openNewTask} />

      {storageError && (
        <p className={styles.alert} role="alert">
          Your changes couldn’t be saved in this browser (storage may be full or blocked). They’ll
          be lost when you close the page.
        </p>
      )}

      <Toolbar>
        <SearchInput value={search} onChange={setSearch} />
        <FilterControls filters={filters} categories={categories} onChange={setFilters} />
        <SortSelect value={sortBy} onChange={setSortBy} />
      </Toolbar>

      <main className={styles.main}>
        <h2 className="visually-hidden">Tasks</h2>
        <TaskList
          tasks={visibleTasks}
          onEdit={openEditTask}
          emptyTitle="No tasks yet"
          emptyMessage="Add your first task with the New task button."
        />
      </main>

      <TaskFormDialog
        open={dialog.open}
        task={dialog.task}
        categories={categories}
        onSubmit={handleSubmit}
        onClose={closeDialog}
      />
      <LiveRegion message={announcement} />
    </div>
  );
}

function App() {
  return (
    <TasksProvider>
      <TaskFlow />
    </TasksProvider>
  );
}

export default App;
