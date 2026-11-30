# TaskFlow — Phase 1: Plan

No code in this phase. The goal is to agree on the shape of the app before we type anything, because changing a plan is cheap and changing code is not.

---

## 1. What we're building and why

A browser-only to-do and schedule app. All data lives in `localStorage`, so there is no server, no login and no network. That keeps the scope small enough to finish properly and lets us focus on React fundamentals: state, derived data, components and hooks.

### The core idea: store little, derive the rest

We store only the raw tasks. Everything you _see_ (Today, Upcoming, overdue flags, search results, sort order) is **calculated** from that list on each render by pure functions.

```
tasks (stored)  →  filterByView  →  applyFilters (search, priority, category, status)  →  sortTasks  →  <TaskList />
```

> Beginner mistake to avoid: storing derived values like `isOverdue: true` on the task. It goes stale the moment the clock passes the due time. If you can calculate it, don't store it.

---

## 2. Folder structure

The folder `react-app-2` is currently empty, so Phase 2 will scaffold Vite straight into it.

```
react-app-2/
├─ index.html
├─ package.json
├─ vite.config.js            # also holds the Vitest config
├─ eslint.config.js
├─ .prettierrc
├─ .gitignore
├─ README.md
├─ docs/
│  └─ PLAN.md                # this plan, so it lives with the code
└─ src/
   ├─ main.jsx               # mounts <App /> into the page
   ├─ App.jsx                # owns view/search/filter/sort state, wires everything
   │
   ├─ components/
   │  ├─ layout/
   │  │  ├─ Header.jsx               # app name, task count, "New task" button
   │  │  └─ ViewTabs.jsx             # Today / Upcoming / All / Completed
   │  ├─ toolbar/
   │  │  ├─ SearchInput.jsx          # search by title
   │  │  ├─ FilterControls.jsx       # priority, category, status selects
   │  │  └─ SortSelect.jsx           # due date / priority / created
   │  ├─ tasks/
   │  │  ├─ TaskList.jsx             # renders items, or EmptyState
   │  │  ├─ TaskItem.jsx             # one task row: checkbox, meta, actions
   │  │  ├─ TaskForm.jsx             # add + edit form with inline validation
   │  │  └─ TaskFormDialog.jsx       # wraps TaskForm in a native <dialog>
   │  └─ common/
   │     ├─ EmptyState.jsx           # "Nothing due today" style messages
   │     ├─ PriorityBadge.jsx        # coloured low/medium/high pill
   │     └─ LiveRegion.jsx           # aria-live announcer ("Task added")
   │   (each component gets a sibling Component.module.css)
   │
   ├─ context/
   │  └─ TasksContext.jsx    # provides tasks + actions to deep components
   │
   ├─ hooks/
   │  ├─ useLocalStorage.js  # generic: read/write any JSON value safely
   │  └─ useTasks.js         # task actions: add, update, remove, toggle
   │
   ├─ utils/
   │  ├─ constants.js        # PRIORITIES, VIEWS, SORT_OPTIONS, STORAGE_KEY
   │  ├─ dates.js            # isToday, isWithinNextDays, isOverdue, formatDue, buildDueAt
   │  ├─ taskFilters.js      # filterByView, matchesSearch, applyFilters
   │  ├─ taskSort.js         # sortTasks(tasks, sortKey)
   │  ├─ taskValidation.js   # validateTask(formValues) → { title: "Title is required", ... }
   │  ├─ taskSchema.js       # createTask(), sanitizeTasks(raw) for corrupted storage
   │  └─ tasksReducer.js     # pure reducer: (tasks, action) → new tasks
   │
   ├─ styles/
   │  ├─ variables.css       # colours, spacing scale, radii, shadows, transitions
   │  ├─ reset.css           # small modern reset
   │  └─ global.css          # body, typography, focus styles, utility classes
   │
   └─ test/
      └─ setup.js            # jest-dom matchers for Vitest
```

Tests sit next to the file they test (`dates.test.js` beside `dates.js`), so you never have to hunt for them.

### Why CSS Modules + CSS variables

- **CSS variables** in `variables.css` are the design system: one place to change a colour or spacing step, and later the dark theme is just a second set of values.
- **CSS Modules** (`TaskItem.module.css`) scope class names to one component, so `.title` in two files never collide. No library needed; Vite supports them out of the box.

---

## 3. Data model

### One task

```js
{
  id: "6f1c2a9e-3b7d-4e2a-9c51-0d8e4b7a1f23", // crypto.randomUUID()
  title: "Submit week 8 assignment",          // required, trimmed, 1–100 chars
  description: "Push to GitHub and share the link", // optional, "" if empty
  dueAt: "2026-12-02T17:00:00.000Z",          // ISO string, full date + time
  priority: "high",                            // "low" | "medium" | "high"
  category: "Bootcamp",                        // free text, "" means uncategorised
  status: "active",                            // "active" | "completed"
  createdAt: "2026-11-30T05:20:00.000Z",       // ISO string, set once
  completedAt: null                            // ISO string when completed, else null
}
```

### Decisions and trade-offs

| Decision                                                                                               | Why                                                                                                                               |
| ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| `crypto.randomUUID()` instead of the `uuid` package                                                    | Built into every modern browser, so one less dependency.                                                                          |
| One `dueAt` ISO string instead of separate date and time fields                                        | One value to compare and sort. ISO strings survive `JSON.stringify` (a `Date` object does not: it comes back as a string anyway). |
| The form has a **date** input (required) and a **time** input (optional). No time means 23:59 that day | Most tasks have a day but not an exact time. `buildDueAt(date, time)` in `dates.js` combines them.                                |
| `completedAt` (not in your brief)                                                                      | Lets the Completed view sort by "most recently done" and costs one field. Tell me if you'd rather drop it.                        |
| `status` string instead of a `completed: true/false` boolean                                           | Matches your brief, and leaves room for a future status like "archived" without a migration.                                      |
| Category is free text with suggestions (`<datalist>` of categories you've already used)                | Flexible, no separate "manage categories" screen for the MVP.                                                                     |

> Beginner mistake to avoid: `new Date("2026-12-02")` is parsed as **UTC midnight**, which in a western time zone is the evening of Dec 1. We'll use `date-fns`' `parseISO` and local date helpers so "today" means _your_ today.

### What's stored in localStorage

```js
// key: "taskflow:v1"
{ "version": 1, "tasks": [ /* task objects */ ] }
```

Wrapping the array with a `version` number means that if we ever change the task shape, we can detect old data and migrate it instead of crashing.

### Corrupted data plan

`useLocalStorage` wraps `JSON.parse` in `try/catch`. Then `sanitizeTasks(raw)` keeps only objects that look like valid tasks (has an id, non-empty title, valid `dueAt`, known priority/status) and fills safe defaults for missing optional fields. A broken item is dropped instead of breaking the whole app.

---

## 4. State: what lives where

| State                                    | Where                       | Tool                               | Why                                                                                       |
| ---------------------------------------- | --------------------------- | ---------------------------------- | ----------------------------------------------------------------------------------------- |
| The task list                            | `useTasks` → `TasksContext` | `useLocalStorage` + a pure reducer | Many related actions on one array. A reducer keeps every change in one testable function. |
| Current view, search text, filters, sort | `App.jsx`                   | `useState`                         | Only App, the toolbar and the list need them, so props are fine.                          |
| Form fields + errors                     | `TaskForm.jsx`              | `useState`                         | Local to the form; nobody else cares until you submit.                                    |
| Which task is being edited / dialog open | `App.jsx`                   | `useState`                         | Header ("New task") and TaskItem ("Edit") both open the dialog.                           |
| Live-region message                      | `TasksContext`              | `useState`                         | Actions announce "Task completed" etc. from wherever they happen.                         |

### `useReducer` vs `useState` for tasks

With `useState` you'd write add/update/delete/toggle logic inside the hook, mixed with React. With a reducer, `tasksReducer(tasks, action)` is a plain function: no React, trivial to test in Phase 3, and impossible to forget to copy the array because every case must _return_ a new one.

Plan: `useTasks` calls `useLocalStorage` for persistence and applies the reducer through a functional update:

```
setTasks(prev => tasksReducer(prev, { type: "toggle", id }))
```

That gives us one source of truth (localStorage-backed state) and a pure reducer. Actions: `add`, `update`, `remove`, `toggle`.

> Beginner mistake to avoid: `tasks.push(newTask); setTasks(tasks)`. That mutates the existing array, React sees the same reference and may not re-render. Always return a new array (`[...tasks, newTask]`, `.map`, `.filter`).

### Why Context, and only for tasks

`TaskItem` needs `toggle`, `remove` and "edit" but sits three levels below `App`. Context avoids passing those through `TaskList` which doesn't use them. Filters/sort stay as props: they're used one level down, so Context would hide the data flow for no gain.

---

## 5. Component tree

```
<App>                                  state: view, search, filters, sort, editingTask
└─ <TasksProvider>                     tasks + actions + announcement
   ├─ <Header />                       "TaskFlow", "3 due today", [New task]
   ├─ <ViewTabs />                     Today | Upcoming | All | Completed  (role="tablist")
   ├─ <Toolbar>
   │  ├─ <SearchInput />               labelled search box
   │  ├─ <FilterControls />            priority · category · status
   │  └─ <SortSelect />                due date · priority · created
   ├─ <main>
   │  └─ <TaskList tasks={visibleTasks}>
   │     ├─ <TaskItem /> × n           checkbox, title, due, PriorityBadge, category, Overdue flag, Edit, Delete
   │     └─ <EmptyState />             shown when visibleTasks is empty
   ├─ <TaskFormDialog>                 native <dialog>: Esc to close, focus handled by the browser
   │  └─ <TaskForm initialTask?>       same form for add and edit
   └─ <LiveRegion />                   aria-live="polite" announcements
```

### View rules

- **Today**: active tasks due today, _plus_ overdue active tasks pinned on top (so nothing late disappears).
- **Upcoming**: active tasks due after today, up to 7 days ahead.
- **All**: every task.
- **Completed**: completed tasks, newest `completedAt` first by default.

The **status** filter only matters in the All view (Today/Upcoming are already active, Completed is already completed), so we'll show it only there. Otherwise you could pick "Completed" in the Today view and get a confusing empty list.

---

## 6. Pure helpers (outside components)

| File                | Functions                                                                                                     | Tested in |
| ------------------- | ------------------------------------------------------------------------------------------------------------- | --------- |
| `dates.js`          | `buildDueAt(date, time)`, `isToday`, `isWithinNextDays(dueAt, 7)`, `isOverdue(task, now)`, `formatDue(dueAt)` | Phase 3/7 |
| `taskFilters.js`    | `filterByView(tasks, view, now)`, `matchesSearch(task, query)`, `applyFilters(tasks, filters)`                | Phase 5/7 |
| `taskSort.js`       | `sortTasks(tasks, sortKey)` with priority weights `{ high: 3, medium: 2, low: 1 }`                            | Phase 5/7 |
| `taskValidation.js` | `validateTask(values)` → errors object, empty object means valid                                              | Phase 4/7 |
| `taskSchema.js`     | `createTask(values)`, `sanitizeTasks(raw)`                                                                    | Phase 3   |
| `tasksReducer.js`   | `tasksReducer(tasks, action)`                                                                                 | Phase 3   |

Functions that depend on "now" take `now` as an argument instead of calling `new Date()` inside. That makes tests deterministic: you can test "is this overdue?" as if it were any date you like.

> Beginner mistake to avoid: `tasks.sort(...)` sorts **in place** and mutates state. `sortTasks` will copy first (`[...tasks].sort(...)` or `toSorted`).

---

## 7. Where `useMemo` / `useCallback` will matter

We won't add them everywhere. The two places they're justified:

1. **`useMemo` for `visibleTasks`** in `App`. The filter → sort pipeline runs on every render, including every keystroke in the form dialog. With 20 tasks that's nothing; with 2,000 it's noticeable. It's also cheap to add and the dependencies are obvious (`tasks, view, filters, sort`). Honest note: for MVP sizes this is optional, and we'll measure rather than guess.
2. **`useCallback` + `useMemo` for the Context value.** Every component that reads `TasksContext` re-renders when the value object changes. If we build `{ tasks, add, toggle }` fresh on every render, all consumers re-render every time. Stable action functions and a memoised value prevent that.

---

## 8. Accessibility and UX plan (built in from Phase 4, checked in Phase 6)

- Semantic structure: `<header>`, `<nav>` for views, `<main>`, `<ul>`/`<li>` for tasks, real `<button>`s.
- Every input has a `<label>`; errors are linked with `aria-describedby` and `aria-invalid`.
- Visible `:focus-visible` outline from `global.css`, never `outline: none` without a replacement.
- `aria-live="polite"` region announces "Task added", "Task completed", "Task deleted".
- Overdue is shown with **text + icon + colour**, not colour alone.
- Delete asks for confirmation (or offers Undo; we'll decide in Phase 4).
- Mobile-first CSS: single column at 360px, toolbar wraps, sidebar-style view nav from ~768px.

---

## 9. Edge cases we'll handle

- Empty or whitespace-only title → inline error "Give your task a title".
- Missing or invalid date → inline error; never store an invalid `dueAt`.
- Due date in the past while **adding** → allowed but warned (you might be logging something late).
- Corrupted or hand-edited localStorage → `try/catch` + `sanitizeTasks`, app still loads.
- localStorage full or blocked (private mode) → catch the write error and show a message instead of crashing.
- Search with extra spaces or different case → trim and compare lowercase.
- Two tabs open → nice-to-have later via the `storage` event; not in MVP.

---

## 10. Dependencies

| Package                                                                                                 | Why                                                                                |
| ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `react`, `react-dom`, `vite`, `@vitejs/plugin-react`                                                    | Scaffold                                                                           |
| `date-fns`                                                                                              | Allowed; date maths without timezone bugs                                          |
| `eslint` + `eslint-plugin-react-hooks` + `eslint-plugin-react-refresh`                                  | Comes with the Vite template; the hooks plugin catches missing effect dependencies |
| `prettier` + `eslint-config-prettier`                                                                   | Formatting, and stops ESLint and Prettier fighting over style                      |
| `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom` | Tests (Phase 3 and 7)                                                              |

No `uuid` (we use `crypto.randomUUID()`), no UI library, no state library.

---

## 11. Git plan

`main` stays clean and always runs. One branch per phase, merged when it works:

| Phase | Branch                   |
| ----- | ------------------------ |
| 2     | `chore/project-setup`    |
| 3     | `feat/task-logic`        |
| 4     | `feat/task-ui`           |
| 5     | `feat/views-search-sort` |
| 6     | `feat/polish-a11y`       |
| 7     | `test/coverage`          |
| 8     | `docs/readme-deploy`     |

Suggested commit for this phase, once `docs/PLAN.md` is saved in the repo in Phase 2:
`docs: add architecture plan`

---

## 12. One thing to understand

**Single source of truth.** Only the task array is real state. Views, overdue flags, search results and sort order are all _answers to questions_ about that array. Once that clicks, most React bugs (things being "out of sync") stop happening.

## 13. Exercise

On paper (or in a notes file), write three example task objects that would test our view rules: one that should show in **Today** as overdue, one that should show in **Upcoming** but not Today, and one that should show in neither (more than 7 days away). Use today's date as your reference. We'll turn your examples into real test cases in Phase 3.
