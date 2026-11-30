import { useMemo, useRef, useState } from 'react';
import buttons from './components/common/Button.module.css';
import { LiveRegion } from './components/common/LiveRegion.jsx';
import { Header } from './components/layout/Header.jsx';
import { ViewTabs } from './components/layout/ViewTabs.jsx';
import { TaskFormDialog } from './components/tasks/TaskFormDialog.jsx';
import { TaskList } from './components/tasks/TaskList.jsx';
import { FilterControls } from './components/toolbar/FilterControls.jsx';
import { SearchInput } from './components/toolbar/SearchInput.jsx';
import { SortSelect } from './components/toolbar/SortSelect.jsx';
import { Toolbar } from './components/toolbar/Toolbar.jsx';
import { useTasksContext } from './context/TasksContext.js';
import { TasksProvider } from './context/TasksProvider.jsx';
import { useFocusFallback } from './hooks/useFocusFallback.js';
import { useNow } from './hooks/useNow.js';
import {
  COMPLETED_SORT_OPTION,
  DEFAULT_FILTERS,
  DEFAULT_SORT,
  DEFAULT_VIEW,
  SORT_OPTIONS,
  STATUS,
  VIEW,
  VIEW_OPTIONS,
  VIEW_PANEL_ID,
  getViewTabId,
} from './utils/constants.js';
import { isOverdue } from './utils/dates.js';
import {
  countByView,
  getCategories,
  getEffectiveSort,
  getVisibleTasks,
  hasActiveFilters,
  showsStatusFilter,
} from './utils/taskFilters.js';
import styles from './App.module.css';

const TASKS_HEADING_ID = 'tasks-heading';

const EMPTY_MESSAGES = {
  [VIEW.TODAY]: { title: 'Nothing due today', message: 'Enjoy the free time, or plan ahead.' },
  [VIEW.UPCOMING]: {
    title: 'Nothing in the next 7 days',
    message: 'Your week is clear. Add a task to plan ahead.',
  },
  [VIEW.ALL]: { title: 'No tasks yet', message: 'Add your first task with the New task button.' },
  [VIEW.COMPLETED]: {
    title: 'Nothing completed yet',
    message: 'Tick off a task and it will show up here.',
  },
};

function TaskFlow() {
  const { tasks, addTask, updateTask, announce, announcement, storageError } = useTasksContext();
  const now = useNow();

  // UI state lives here because Header, the tabs, the toolbar, the list and the dialog need it.
  const [dialog, setDialog] = useState({ open: false, task: null });
  const [view, setView] = useState(DEFAULT_VIEW);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [sortBy, setSortBy] = useState(DEFAULT_SORT);

  // The pipeline (view → search/filters → sort) loops over every task several times.
  // useMemo skips that work when an unrelated render happens, e.g. typing in the
  // dialog form. Cheap at 20 tasks, noticeable at thousands.
  const visibleTasks = useMemo(
    () => getVisibleTasks(tasks, { view, search, filters, sortBy, now }),
    [tasks, view, search, filters, sortBy, now],
  );

  // If a task disappears while focused (deleted, or completed in Today), send focus
  // to the list heading instead of letting it fall to the top of the page.
  const tasksHeadingRef = useRef(null);
  useFocusFallback(tasksHeadingRef, visibleTasks);

  // Small derived values: cheap enough to calculate on every render without useMemo.
  const counts = countByView(tasks, now);
  const activeCount = tasks.filter((task) => task.status === STATUS.ACTIVE).length;
  const overdueCount = tasks.filter((task) => isOverdue(task, now)).length;
  const categories = getCategories(tasks);
  const isFiltering = hasActiveFilters(search, filters);
  const activeFilterCount = Object.entries(filters).filter(
    ([key, value]) => value !== 'all' && (key !== 'status' || showsStatusFilter(view)),
  ).length;
  const viewLabel = VIEW_OPTIONS.find((option) => option.value === view).label;
  const sortOptions =
    view === VIEW.COMPLETED ? [COMPLETED_SORT_OPTION, ...SORT_OPTIONS] : SORT_OPTIONS;

  const openNewTask = () => setDialog({ open: true, task: null });
  const openEditTask = (task) => setDialog({ open: true, task });
  const closeDialog = () => setDialog({ open: false, task: null });
  const clearFilters = () => {
    setSearch('');
    setFilters(DEFAULT_FILTERS);
  };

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

  // Three kinds of empty: brand new user, filters hiding everything, or a quiet view.
  let empty;
  let emptyAction = null;
  if (tasks.length === 0) {
    empty = {
      title: 'Welcome to TaskFlow',
      message: 'Plan your day: add a task with a due date and TaskFlow keeps it in order.',
    };
    emptyAction = (
      <button type="button" className={buttons.primary} onClick={openNewTask}>
        Add your first task
      </button>
    );
  } else if (isFiltering) {
    empty = { title: 'No matching tasks', message: 'Try a different search or clear the filters.' };
    emptyAction = (
      <button type="button" className={buttons.secondary} onClick={clearFilters}>
        Clear search and filters
      </button>
    );
  } else {
    empty = EMPTY_MESSAGES[view];
    if (view !== VIEW.COMPLETED) {
      emptyAction = (
        <button type="button" className={buttons.secondary} onClick={openNewTask}>
          Add a task
        </button>
      );
    }
  }

  return (
    <div className={styles.app}>
      {/* Lets keyboard users jump past the header and toolbar straight to the tasks. */}
      <a
        href={`#${TASKS_HEADING_ID}`}
        className="skip-link"
        onClick={(event) => {
          // Browsers don't all move keyboard focus on #links, so we do it ourselves.
          event.preventDefault();
          tasksHeadingRef.current?.focus();
        }}
      >
        Skip to tasks
      </a>

      <Header activeCount={activeCount} overdueCount={overdueCount} onNewTask={openNewTask} />

      {storageError && (
        <p className={styles.alert} role="alert">
          Your changes couldn’t be saved in this browser (storage may be full or blocked). They’ll
          be lost when you close the page.
        </p>
      )}

      <main className={styles.main}>
        <ViewTabs view={view} counts={counts} onChange={setView} />

        <Toolbar
          activeFilterCount={activeFilterCount}
          search={<SearchInput value={search} onChange={setSearch} />}
          filtersSlot={
            <>
              <FilterControls
                filters={filters}
                categories={categories}
                showStatus={showsStatusFilter(view)}
                onChange={setFilters}
              />
              <SortSelect
                value={getEffectiveSort(view, sortBy)}
                options={sortOptions}
                onChange={setSortBy}
              />
            </>
          }
        />

        <div
          id={VIEW_PANEL_ID}
          role="tabpanel"
          aria-labelledby={getViewTabId(view)}
          className={styles.panel}
        >
          <div className={styles.panelHeader}>
            <h2
              id={TASKS_HEADING_ID}
              ref={tasksHeadingRef}
              tabIndex={-1}
              className={styles.panelTitle}
            >
              {viewLabel}
            </h2>
            <p className={styles.resultCount} aria-live="polite">
              {visibleTasks.length} {visibleTasks.length === 1 ? 'task' : 'tasks'}
              {isFiltering && ' match'}
            </p>
          </div>
          <TaskList
            tasks={visibleTasks}
            now={now}
            onEdit={openEditTask}
            emptyTitle={empty.title}
            emptyMessage={empty.message}
            emptyAction={emptyAction}
          />
        </div>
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
