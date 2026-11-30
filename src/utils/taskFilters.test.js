import {
  applyFilters,
  countByView,
  filterByView,
  getCategories,
  getEffectiveSort,
  getVisibleTasks,
  hasActiveFilters,
  matchesSearch,
} from './taskFilters.js';

// Local-time dates so the view rules work in any time zone. Months start at 0 (11 = Dec).
const NOW = new Date(2026, 11, 2, 12, 0); // Wed Dec 2, noon
const at = (...parts) => new Date(...parts).toISOString();
const ALL_FILTERS = { priority: 'all', category: 'all', status: 'all' };

const task = (id, overrides = {}) => ({
  id,
  title: id,
  description: '',
  dueAt: at(2026, 11, 2, 18, 0),
  priority: 'medium',
  category: '',
  status: 'active',
  createdAt: at(2026, 11, 1, 9, 0),
  completedAt: null,
  ...overrides,
});

const overdue = task('Overdue report', { dueAt: at(2026, 11, 1, 9, 0), priority: 'low' });
const today = task('Gym today', { category: 'Health' });
const tomorrow = task('Call mum', { dueAt: at(2026, 11, 3, 10, 0), category: 'Family' });
const nextWeek = task('Dentist', { dueAt: at(2026, 11, 9, 10, 0), priority: 'high' });
const farAway = task('Holiday', { dueAt: at(2026, 11, 20, 10, 0) });
const done = task('Done thing', { status: 'completed', completedAt: at(2026, 11, 2, 8, 0) });
const tasks = [overdue, today, tomorrow, nextWeek, farAway, done];
const titles = (list) => list.map((t) => t.title);

describe('filterByView', () => {
  it('Today: due today plus anything overdue, active only', () => {
    expect(titles(filterByView(tasks, 'today', NOW))).toEqual(['Overdue report', 'Gym today']);
  });

  it('Upcoming: after today, within 7 days, active only', () => {
    expect(titles(filterByView(tasks, 'upcoming', NOW))).toEqual(['Call mum', 'Dentist']);
  });

  it('Completed: completed tasks only', () => {
    expect(titles(filterByView(tasks, 'completed', NOW))).toEqual(['Done thing']);
  });

  it('All: everything', () => {
    expect(filterByView(tasks, 'all', NOW)).toHaveLength(tasks.length);
  });
});

describe('matchesSearch', () => {
  it('is case-insensitive and ignores surrounding spaces', () => {
    expect(matchesSearch(today, '  GYM ')).toBe(true);
    expect(matchesSearch(today, 'swim')).toBe(false);
    expect(matchesSearch(today, '')).toBe(true);
  });
});

describe('applyFilters', () => {
  it('combines search, priority, category and status', () => {
    expect(titles(applyFilters(tasks, { filters: { ...ALL_FILTERS, priority: 'high' } }))).toEqual([
      'Dentist',
    ]);
    expect(
      titles(applyFilters(tasks, { filters: { ...ALL_FILTERS, category: 'Family' } })),
    ).toEqual(['Call mum']);
    expect(
      titles(applyFilters(tasks, { filters: { ...ALL_FILTERS, status: 'completed' } })),
    ).toEqual(['Done thing']);
    expect(
      applyFilters(tasks, { search: 'gym', filters: { ...ALL_FILTERS, priority: 'high' } }),
    ).toEqual([]);
  });
});

describe('getVisibleTasks', () => {
  it('runs view → filters → sort, with overdue pinned first', () => {
    const result = getVisibleTasks(tasks, {
      view: 'today',
      search: '',
      filters: ALL_FILTERS,
      sortBy: 'priority',
      now: NOW,
    });
    // Overdue (low priority) still comes before today's medium task.
    expect(titles(result)).toEqual(['Overdue report', 'Gym today']);
  });

  it('ignores the status filter outside the All view', () => {
    const result = getVisibleTasks(tasks, {
      view: 'today',
      search: '',
      filters: { ...ALL_FILTERS, status: 'completed' },
      sortBy: 'dueAt',
      now: NOW,
    });
    expect(result).toHaveLength(2);
  });
});

describe('countByView', () => {
  it('counts each view', () => {
    expect(countByView(tasks, NOW)).toEqual({ today: 2, upcoming: 2, all: 6, completed: 1 });
  });
});

describe('getEffectiveSort', () => {
  it('only allows "recently completed" in the Completed view', () => {
    expect(getEffectiveSort('completed', 'completedAt')).toBe('completedAt');
    expect(getEffectiveSort('today', 'completedAt')).toBe('dueAt');
    expect(getEffectiveSort('today', 'priority')).toBe('priority');
  });
});

describe('hasActiveFilters', () => {
  it('detects search text or any non-default filter', () => {
    expect(hasActiveFilters('', ALL_FILTERS)).toBe(false);
    expect(hasActiveFilters('  ', ALL_FILTERS)).toBe(false);
    expect(hasActiveFilters('x', ALL_FILTERS)).toBe(true);
    expect(hasActiveFilters('', { ...ALL_FILTERS, category: 'Work' })).toBe(true);
  });
});

describe('getCategories', () => {
  it('returns unique, sorted, non-empty categories', () => {
    const list = [
      { category: 'Work' },
      { category: '' },
      { category: 'Home' },
      { category: 'Work' },
    ];
    expect(getCategories(list)).toEqual(['Home', 'Work']);
  });
});
